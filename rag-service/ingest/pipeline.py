"""
Unified document ingestion pipeline.

Supports:
  PDF   — PyMuPDF structure extraction → section-aware chunking
  HTML  — BeautifulSoup structural parsing → section-aware chunking

Entry points:
  ingest_document(path, meta, client)       — sync, for known local files
  run_pipeline(source, ministry_id, client) — async, for URLs / worker queue

Ingestion flow:
  source (path | URL)
    → fetch (if URL)
    → extract (PDF or HTML → ExtractedDocument with sections)
    → chunk   (section-aware → list[ChunkPayload])
    → embed   (dense-only, per chunk — see ingest/embedder.py)
    → upsert  (Qdrant, batched)
"""
from __future__ import annotations

import hashlib
import logging
import uuid
from pathlib import Path
from typing import Any, Optional

from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct

from ingest.chunker import chunk_document
from ingest.collection import COLLECTION_NAME, DENSE_VECTOR_NAME
from ingest.embedder import get_encoder
from ingest.extractor import (
    ExtractedDocument,
    detect_date,
    detect_doc_type,
    detect_language,
    extract_html,
    extract_pdf,
)
from ingest.metadata import (
    MINISTRY_REGISTRY,
    VALID_DOC_TYPES,
    VALID_LANGUAGES,
    ChunkPayload,
    DocumentIngestionMeta,
)

logger = logging.getLogger(__name__)

DEFAULT_EMBED_BATCH  = 8    # chunks per encoder forward pass
DEFAULT_UPSERT_BATCH = 64   # points per Qdrant upsert call
_PDF_MAGIC = b"%PDF-"


# ── Low-level sync ingestion ──────────────────────────────────────────────────

def ingest_document(
    path: str | Path,
    meta: DocumentIngestionMeta,
    client: QdrantClient,
    embed_batch_size: int = DEFAULT_EMBED_BATCH,
    upsert_batch_size: int = DEFAULT_UPSERT_BATCH,
) -> dict[str, Any]:
    """
    Ingest a single local document (PDF or HTML file) into Qdrant.

    The meta object supplies all mandatory citation fields (title, ministry,
    doc_type, date, file_url).  Pass them explicitly or build from auto-
    detection via run_pipeline().

    Returns a summary dict: {document_id, chunks, pages, ministry_id, status}.
    """
    path = Path(path)
    if not path.is_file():
        raise FileNotFoundError(f"Document not found: {path}")

    # ── Extract ───────────────────────────────────────────────────────────────
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        extracted = extract_pdf(path)
    elif suffix in (".html", ".htm"):
        extracted = extract_html(path.read_text(encoding="utf-8", errors="replace"), url=str(path))
    else:
        # Try to detect from content
        raw = path.read_bytes()
        if raw[:5] == _PDF_MAGIC:
            extracted = extract_pdf(path)
        else:
            extracted = extract_html(raw.decode("utf-8", errors="replace"), url=str(path))

    if not extracted.sections:
        logger.warning("[%s] No content extracted — skipped.", meta.document_id)
        return {"document_id": meta.document_id, "chunks": 0, "pages": 0, "status": "empty"}

    # Override metadata language from extractor if not explicitly set
    if meta.language == "EN" and extracted.language != "EN":
        meta.language = extracted.language

    logger.info(
        "[%s] Extracted %d sections from %s (%s)",
        meta.document_id, len(extracted.sections), path.name, extracted.source_type,
    )

    # ── Chunk ─────────────────────────────────────────────────────────────────
    payloads: list[ChunkPayload] = chunk_document(extracted, meta)
    if not payloads:
        logger.warning("[%s] Chunker produced 0 chunks.", meta.document_id)
        return {"document_id": meta.document_id, "chunks": 0, "pages": extracted.page_count, "status": "empty"}

    # ── Embed ─────────────────────────────────────────────────────────────────
    encoder = get_encoder()
    points: list[PointStruct] = []
    total = len(payloads)
    logger.info("[%s] Embedding %d chunks…", meta.document_id, total)

    for start in range(0, total, embed_batch_size):
        batch   = payloads[start : start + embed_batch_size]
        texts   = [p.text for p in batch]
        vectors = encoder.encode_batch(texts, batch_size=embed_batch_size)

        for payload, ev in zip(batch, vectors):
            # Use deterministic chunk_id as the Qdrant point ID so re-ingestion
            # upserts the same point rather than creating duplicates.
            point_id = str(uuid.uuid5(uuid.NAMESPACE_URL, payload.chunk_id))
            points.append(PointStruct(
                id=point_id,
                vector={DENSE_VECTOR_NAME: ev.dense},
                payload=payload.as_payload(),
            ))

    # ── Upsert ────────────────────────────────────────────────────────────────
    logger.info("[%s] Upserting %d points to Qdrant…", meta.document_id, len(points))
    for start in range(0, len(points), upsert_batch_size):
        batch = points[start : start + upsert_batch_size]
        client.upsert(collection_name=COLLECTION_NAME, points=batch)

    logger.info("[%s] Ingestion complete — %d chunks.", meta.document_id, total)
    return {
        "document_id": meta.document_id,
        "file":        path.name,
        "chunks":      total,
        "pages":       extracted.page_count,
        "ministry_id": meta.ministry_id,
        "status":      "ok",
    }


# ── High-level async pipeline (used by the worker) ───────────────────────────

async def run_pipeline(
    source: str,
    ministry_id: Optional[str] = None,
    meta_override: Optional[dict[str, Any]] = None,
    client: Optional[QdrantClient] = None,
    embed_batch_size: int = DEFAULT_EMBED_BATCH,
    upsert_batch_size: int = DEFAULT_UPSERT_BATCH,
) -> dict[str, Any]:
    """
    Async entry point: fetch → extract → auto-detect metadata → chunk → embed → upsert.

    source:        http/https URL, file:// URL, or local file path
    ministry_id:   must be a key in MINISTRY_REGISTRY if the ministry cannot
                   be inferred from the URL; raises ValueError if missing
    meta_override: dict of explicit metadata overrides (title, doc_type, date,
                   file_url, language, document_id, title_bn)
    client:        Qdrant client; creates a default local client if None
    """
    import tempfile
    import asyncio

    meta_override = meta_override or {}
    if client is None:
        client = _default_client()

    # ── Resolve source: URL vs local file ─────────────────────────────────────
    if source.startswith("file://"):
        local_path = Path(source[7:])
        is_remote  = False
        remote_url = None
    elif source.startswith(("http://", "https://")):
        is_remote  = True
        remote_url = source
        local_path = None
    else:
        local_path = Path(source)
        is_remote  = False
        remote_url = None

    # ── Fetch remote document ─────────────────────────────────────────────────
    if is_remote:
        import httpx
        logger.info("Fetching: %s", remote_url)
        async with httpx.AsyncClient(timeout=60, follow_redirects=True, verify=False) as hx:
            resp = await hx.get(remote_url)
        resp.raise_for_status()
        content_type = resp.headers.get("content-type", "").lower()
        is_pdf = "pdf" in content_type or remote_url.lower().endswith(".pdf")
        raw = resp.content

        # Write to a temp file for extractor
        suffix = ".pdf" if is_pdf else ".html"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tf:
            tf.write(raw)
            local_path = Path(tf.name)
    else:
        remote_url = meta_override.get("file_url", str(local_path))
        is_pdf = local_path.suffix.lower() == ".pdf" or local_path.read_bytes()[:5] == _PDF_MAGIC

    # ── Extract ───────────────────────────────────────────────────────────────
    if is_pdf:
        extracted = await asyncio.to_thread(extract_pdf, local_path)
    else:
        html = local_path.read_text(encoding="utf-8", errors="replace")
        extracted = await asyncio.to_thread(extract_html, html, remote_url or str(local_path))

    if is_remote and local_path:
        local_path.unlink(missing_ok=True)

    # ── Auto-detect metadata from extracted content ───────────────────────────
    url_str = remote_url or str(local_path or source)
    auto_title    = extracted.title or Path(url_str).stem.replace("-", " ").replace("_", " ")
    auto_date     = detect_date(extracted.raw_text)
    auto_language = extracted.language
    auto_doc_type = detect_doc_type(url_str, auto_title)

    # Ministry inference from URL if not provided
    if not ministry_id:
        ministry_id = _infer_ministry_from_url(url_str)
    if not ministry_id:
        raise ValueError(
            f"Could not infer ministry_id from URL {url_str!r}. "
            f"Pass ministry_id explicitly. Valid IDs: {sorted(MINISTRY_REGISTRY)}"
        )
    if ministry_id not in MINISTRY_REGISTRY:
        raise ValueError(f"Unknown ministry_id {ministry_id!r}. Valid: {sorted(MINISTRY_REGISTRY)}")

    # Merge overrides
    title    = meta_override.get("title", auto_title)
    date     = meta_override.get("date", auto_date)
    language = meta_override.get("language", auto_language)
    doc_type = meta_override.get("doc_type", auto_doc_type)
    file_url = meta_override.get("file_url", remote_url or url_str)
    title_bn = meta_override.get("title_bn")
    doc_id   = meta_override.get("document_id")

    # Validate doc_type
    if doc_type not in VALID_DOC_TYPES:
        doc_type = "policy"
    if language not in VALID_LANGUAGES:
        language = "EN"

    # Build stable document_id from URL / content
    if not doc_id:
        seed = f"{ministry_id}:{title}:{date or ''}"
        doc_id = hashlib.sha1(seed.encode()).hexdigest()[:16]

    meta = DocumentIngestionMeta(
        file_path=str(local_path or source),
        ministry_id=ministry_id,
        doc_type=doc_type,
        title=title,
        title_bn=title_bn,
        date=date,
        language=language,
        document_id=doc_id,
        file_url=file_url,
    )

    # ── Chunk ─────────────────────────────────────────────────────────────────
    payloads = await asyncio.to_thread(chunk_document, extracted, meta)
    if not payloads:
        return {"document_id": doc_id, "chunks": 0, "pages": extracted.page_count, "status": "empty"}

    # ── Embed + Upsert (CPU-bound — run in thread) ────────────────────────────
    result = await asyncio.to_thread(
        _embed_and_upsert,
        payloads, meta, client, embed_batch_size, upsert_batch_size,
    )
    result["pages"] = extracted.page_count
    return result


# ── Embed + upsert (sync, called from thread) ─────────────────────────────────

def _embed_and_upsert(
    payloads: list[ChunkPayload],
    meta: DocumentIngestionMeta,
    client: QdrantClient,
    embed_batch_size: int,
    upsert_batch_size: int,
) -> dict[str, Any]:
    encoder = get_encoder()
    points: list[PointStruct] = []
    total = len(payloads)

    logger.info("[%s] Embedding %d chunks…", meta.document_id, total)
    for start in range(0, total, embed_batch_size):
        batch   = payloads[start : start + embed_batch_size]
        texts   = [p.text for p in batch]
        vectors = encoder.encode_batch(texts, batch_size=embed_batch_size)

        for payload, ev in zip(batch, vectors):
            point_id = str(uuid.uuid5(uuid.NAMESPACE_URL, payload.chunk_id))
            points.append(PointStruct(
                id=point_id,
                vector={DENSE_VECTOR_NAME: ev.dense},
                payload=payload.as_payload(),
            ))

    logger.info("[%s] Upserting %d points…", meta.document_id, len(points))
    for start in range(0, len(points), upsert_batch_size):
        batch = points[start : start + upsert_batch_size]
        client.upsert(collection_name=COLLECTION_NAME, points=batch)

    logger.info("[%s] Done — %d chunks ingested.", meta.document_id, total)
    return {
        "document_id": meta.document_id,
        "chunks":      total,
        "ministry_id": meta.ministry_id,
        "title":       meta.title,
        "status":      "ok",
    }


# ── Ministry URL inference ────────────────────────────────────────────────────

_URL_TO_MINISTRY: list[tuple[str, str]] = [
    ("mof.gov.bd",       "mof"),
    ("mof.portal.gov",   "mof"),
    ("mole.gov.bd",      "mle"),
    ("mole.portal.gov",  "mle"),
    ("moedu.gov.bd",     "moe"),
    ("moef.gov.bd",      "moef"),
    ("moa.gov.bd",       "moa"),
    ("mohfw.gov.bd",     "mohfw"),
    ("minlaw.gov.bd",    "molaw"),
    ("mopa.gov.bd",      "mopa"),
    ("modmr.gov.bd",     "modmr"),
    ("mincom.gov.bd",    "mocom"),
    ("mofl.gov.bd",      "mofl"),
    ("mofood.gov.bd",    "mofood"),
    ("mowr.gov.bd",      "mowr"),
    ("minland.gov.bd",   "mola"),
    ("mha.gov.bd",       "moha"),
    ("mofa.gov.bd",      "mofa"),
    ("mod.gov.bd",       "mod"),
    ("plancomm.gov.bd",  "moplanning"),
    ("mopme.gov.bd",     "mopme"),
    ("msw.gov.bd",       "mosw"),
    ("mowca.gov.bd",     "mowca"),
    ("mysc.gov.bd",      "moys"),
    ("moind.gov.bd",     "moind"),
    ("motj.gov.bd",      "motj"),
    ("probashi.gov.bd",  "moewoe"),
    ("powerdivision.gov.bd", "mopemr"),
    ("moritb.gov.bd",    "mortb"),
    ("railway.gov.bd",   "morailways"),
    ("moship.gov.bd",    "mos"),
    ("mocat.gov.bd",     "mocat"),
    ("mohpw.gov.bd",     "mohpw"),
    ("moptcit.gov.bd",   "moict"),
    ("most.gov.bd",      "moscitech"),
    ("moi.gov.bd",       "moi"),
    ("lgd.gov.bd",       "molgrdc"),
    ("mochta.gov.bd",    "mochta"),
    ("moca.gov.bd",      "moca"),
    ("mora.gov.bd",      "morfl"),
    ("molwa.gov.bd",     "molwa"),
]


def _infer_ministry_from_url(url: str) -> Optional[str]:
    url_lower = url.lower()
    for domain, mid in _URL_TO_MINISTRY:
        if domain in url_lower:
            return mid
    return None


# ── Default Qdrant client ─────────────────────────────────────────────────────

def _default_client() -> QdrantClient:
    import os
    return QdrantClient(
        url=os.getenv("QDRANT_URL", "http://localhost:6333"),
        api_key=os.getenv("QDRANT_API_KEY") or None,
    )
