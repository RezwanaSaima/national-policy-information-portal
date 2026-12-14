"""
Structure-aware document chunker.

Replaces the previous RecursiveCharacterTextSplitter approach.

Strategy:
  1. Use section boundaries detected by the extractor as primary split points.
  2. Within each section: split by paragraph first, then by sentence, building
     chunks up to MAX_CHUNK_CHARS.  Never split in the middle of a sentence.
  3. Apply OVERLAP: the last OVERLAP characters of chunk[N] become the start
     of chunk[N+1], keeping context across chunk boundaries.
  4. Prefix each chunk text with its section heading (if any) so the embedding
     and the LLM both know which section the text belongs to.
  5. Every ChunkPayload carries the full mandatory metadata for citations.

Size guidance (characters, not tokens):
  MAX_CHUNK_CHARS = 1400  (~280 BGE-M3 tokens; well inside the 8192-token limit)
  MIN_CHUNK_CHARS = 120   (discard degenerate fragments)
  CHUNK_OVERLAP   = 200   (overlap to preserve cross-chunk context)
"""
from __future__ import annotations

import logging
import re
from datetime import datetime, timezone
from typing import Optional

from ingest.extractor import DocumentSection, ExtractedDocument
from ingest.metadata import ChunkPayload, DocumentIngestionMeta

logger = logging.getLogger(__name__)

MAX_CHUNK_CHARS = 1400
MIN_CHUNK_CHARS = 120
CHUNK_OVERLAP   = 200

# Sentence boundary — punctuation followed by whitespace
_SENT_SPLIT_RE = re.compile(r"(?<=[.!?।])\s+")
# Paragraph boundary
_PARA_SPLIT_RE = re.compile(r"\n\n+")


# ── Public entry point ────────────────────────────────────────────────────────

def chunk_document(
    extracted: ExtractedDocument,
    meta: DocumentIngestionMeta,
) -> list[ChunkPayload]:
    """
    Convert an ExtractedDocument into an ordered list of ChunkPayload objects
    ready for BGE-M3 embedding and Qdrant upsert.
    """
    ts = datetime.now(timezone.utc).isoformat()
    ministry = meta.ministry

    payloads: list[ChunkPayload] = []
    chunk_index = 0

    for section in extracted.sections:
        chunks = _split_section(section)
        for chunk_text in chunks:
            if not chunk_text.strip():
                continue
            payloads.append(ChunkPayload(
                text=chunk_text,
                chunk_index=chunk_index,
                total_chunks=0,         # back-filled below
                section=section.heading,
                page=section.page_start,
                document_id=meta.document_id,
                document_title=meta.title,
                document_title_bn=meta.title_bn,
                document_type=meta.doc_type,
                language=meta.language or extracted.language,
                date=meta.date,
                file_url=meta.file_url,
                file_name=meta.file_name,
                ministry_id=ministry.id,
                ministry_name=ministry.name,
                ministry_name_bn=ministry.name_bn,
                ministry_acronym=ministry.acronym,
                ingested_at=ts,
            ))
            chunk_index += 1

    # Back-fill total_chunks and derive chunk_id
    total = len(payloads)
    for p in payloads:
        p.total_chunks = total
        p.chunk_id = f"{p.document_id}_{p.chunk_index:05d}"

    logger.info(
        "[%s] %d sections → %d chunks (doc: %s)",
        meta.document_id, len(extracted.sections), total, meta.title[:60],
    )
    return payloads


# ── Section splitting ─────────────────────────────────────────────────────────

def _split_section(section: DocumentSection) -> list[str]:
    """
    Split one section's content into MAX_CHUNK_CHARS-bounded chunks.

    Each emitted chunk text is prefixed with the section heading (if any) so
    the chunk is self-contained for retrieval.  Overlap is applied to the
    content portion, not the heading prefix.
    """
    content = (section.content or "").strip()
    heading = (section.heading or "").strip()
    prefix = f"{heading}\n\n" if heading else ""

    if not content and not heading:
        return []

    # If the full content + prefix fits in one chunk, emit as-is
    if len(prefix) + len(content) <= MAX_CHUNK_CHARS:
        return [f"{prefix}{content}".strip()]

    # Need to split the content
    raw_chunks = _split_text(content, max_chars=MAX_CHUNK_CHARS - len(prefix))
    return [f"{prefix}{c}".strip() for c in raw_chunks if c.strip()]


def _split_text(text: str, max_chars: int) -> list[str]:
    """
    Split text into chunks ≤ max_chars using paragraph → sentence hierarchy.
    Applies a trailing overlap so context is not completely lost at boundaries.
    """
    if len(text) <= max_chars:
        return [text] if len(text) >= MIN_CHUNK_CHARS else []

    paragraphs = [p.strip() for p in _PARA_SPLIT_RE.split(text) if p.strip()]

    chunks: list[str] = []
    current_parts: list[str] = []
    current_len: int = 0
    overlap_tail: str = ""

    def flush() -> None:
        nonlocal overlap_tail
        chunk = "\n\n".join(current_parts)
        if len(chunk) >= MIN_CHUNK_CHARS:
            chunks.append(chunk)
        # Compute overlap: take the tail of the last content part
        if current_parts:
            last = current_parts[-1]
            overlap_tail = last[-CHUNK_OVERLAP:] if len(last) > CHUNK_OVERLAP else last
        else:
            overlap_tail = ""

    for para in paragraphs:
        if len(para) > max_chars:
            # Para too long — split by sentences
            sentences = [s.strip() for s in _SENT_SPLIT_RE.split(para) if s.strip()]
            for sent in sentences:
                if current_len + len(sent) + 2 > max_chars and current_parts:
                    flush()
                    current_parts = [overlap_tail] if overlap_tail else []
                    current_len   = len(overlap_tail)
                current_parts.append(sent)
                current_len += len(sent) + 2
        else:
            if current_len + len(para) + 2 > max_chars and current_parts:
                flush()
                current_parts = [overlap_tail] if overlap_tail else []
                current_len   = len(overlap_tail)
            current_parts.append(para)
            current_len += len(para) + 2

    if current_parts:
        flush()

    return chunks
