#!/usr/bin/env python3
"""
NPIP crawler CLI

Subcommands:
  crawl   --ministry <id>   Crawl one ministry website
  crawl   --all             Crawl all ministries with a CrawlConfig
  status                    Show crawl state summary for all ministries
  status  --ministry <id>   Detailed status for one ministry
  purge   --ministry <id> --confirm   Delete all Qdrant points + state for a ministry

Usage examples:
  python crawl_cli.py crawl --ministry mof
  python crawl_cli.py crawl --all
  python crawl_cli.py status
  python crawl_cli.py status --ministry moef
  python crawl_cli.py purge --ministry mof --confirm
"""
from __future__ import annotations

import argparse
import asyncio
import logging
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("crawl_cli")


# ── Helpers ───────────────────────────────────────────────────────────────────

def _make_qdrant():
    from qdrant_client import QdrantClient
    url = os.getenv("QDRANT_URL", "http://localhost:6333")
    api_key = os.getenv("QDRANT_API_KEY", "") or None
    return QdrantClient(url=url, api_key=api_key)


def _make_store():
    from ingest.versioning.store import CrawlStore
    return CrawlStore()


# ── Core crawl logic ──────────────────────────────────────────────────────────

async def _crawl_ministry(ministry_id: str) -> dict:
    from ingest.chunker import chunk_document
    from ingest.collection import COLLECTION_NAME, ensure_collection
    from ingest.crawler.crawler import AsyncCrawler
    from ingest.embedder import get_encoder
    from ingest.metadata import CRAWL_REGISTRY, MINISTRY_REGISTRY
    from ingest.pipeline import DEFAULT_BATCH_SIZE, DEFAULT_UPSERT_BATCH
    from ingest.versioning.detector import (
        Action, commit_ingestion, delete_document_from_qdrant, detect,
    )
    from ingest.versioning.store import CrawlStore
    from qdrant_client.models import PointStruct, SparseVector
    import uuid

    DENSE = os.getenv("DENSE_VECTOR_NAME", "dense")
    SPARSE = os.getenv("SPARSE_VECTOR_NAME", "sparse")

    if ministry_id not in CRAWL_REGISTRY:
        logger.error("No crawl config for ministry_id '%s'.", ministry_id)
        return {"ministry_id": ministry_id, "error": "no crawl config"}

    if ministry_id not in MINISTRY_REGISTRY:
        logger.error("Unknown ministry_id '%s'.", ministry_id)
        return {"ministry_id": ministry_id, "error": "unknown ministry"}

    config = CRAWL_REGISTRY[ministry_id]
    ministry = MINISTRY_REGISTRY[ministry_id]
    client = _make_qdrant()
    store = _make_store()
    encoder = get_encoder()

    ensure_collection(client, recreate=False)

    # Build lookup tables from store for conditional HTTP requests
    existing = {e.url: e for e in store.get_by_ministry(ministry_id)}
    known_etags = {url: e.etag for url, e in existing.items() if e.etag}
    known_hashes = {url: e.content_hash for url, e in existing.items()}

    stats = {"new": 0, "changed": 0, "unchanged": 0, "failed": 0, "total_chunks": 0}

    crawler = AsyncCrawler(
        ministry_id=ministry_id,
        config=config,
        known_etags=known_etags,
        known_hashes=known_hashes,
    )

    async for doc in crawler.crawl():
        result = detect(doc, store)

        if result.action == Action.UNCHANGED:
            stats["unchanged"] += 1
            continue

        if result.action == Action.FAILED:
            stats["failed"] += 1
            store.mark_failed(doc.url)
            continue

        # CHANGED — delete old Qdrant points first
        if result.action == Action.CHANGED and result.previous_entry:
            delete_document_from_qdrant(result.previous_entry.document_id, client)

        # Build fake page list so we can reuse chunk_document
        # For crawled HTML/PDF we already have plain text; wrap it as one "page"
        pages = [(None, doc.content)]  # (page_number=None, text)

        # Build a minimal DocumentIngestionMeta-like object
        from ingest.metadata import ChunkPayload
        from datetime import datetime, timezone
        ts = datetime.now(timezone.utc).isoformat()
        chunks_text = _split_text(doc.content)
        total = len(chunks_text)

        payloads = [
            ChunkPayload(
                text=text,
                chunk_index=idx,
                total_chunks=total,
                page=None,
                document_id=doc.document_id,
                document_title=doc.title,
                document_title_bn=None,
                document_type=doc.doc_type,
                language=doc.language,
                date=None,
                file_url=doc.url,
                file_name=doc.url.split("/")[-1],
                ministry_id=ministry.id,
                ministry_name=ministry.name,
                ministry_name_bn=ministry.name_bn,
                ministry_acronym=ministry.acronym,
                ingested_at=ts,
            )
            for idx, text in enumerate(chunks_text)
        ]

        # Embed + upsert in batches
        points: list[PointStruct] = []
        for i in range(0, len(payloads), DEFAULT_BATCH_SIZE):
            batch = payloads[i: i + DEFAULT_BATCH_SIZE]
            texts = [p.text for p in batch]
            embedded = encoder.encode_batch(texts, batch_size=DEFAULT_BATCH_SIZE)
            for payload, ev in zip(batch, embedded):
                points.append(PointStruct(
                    id=str(uuid.uuid4()),
                    vector={
                        DENSE: ev.dense,
                        SPARSE: SparseVector(indices=ev.sparse_indices, values=ev.sparse_values),
                    },
                    payload=payload.as_payload(),
                ))

        for i in range(0, len(points), DEFAULT_UPSERT_BATCH):
            client.upsert(collection_name=COLLECTION_NAME, points=points[i: i + DEFAULT_UPSERT_BATCH])

        commit_ingestion(doc, len(payloads), store, result)

        stats[result.action.value] += 1
        stats["total_chunks"] += len(payloads)
        logger.info("[%s] %s — %d chunks", result.action.value.upper(), doc.url[:80], len(payloads))

    store.close()
    return {"ministry_id": ministry_id, **stats}


def _split_text(text: str) -> list[str]:
    """Reuse the same splitter as the PDF pipeline."""
    from ingest.chunker import _SPLITTER
    return [c.strip() for c in _SPLITTER.split_text(text) if c.strip()]


# ── Subcommand handlers ───────────────────────────────────────────────────────

def cmd_crawl(args: argparse.Namespace) -> None:
    from ingest.metadata import CRAWL_REGISTRY

    if args.all:
        ministries = list(CRAWL_REGISTRY.keys())
    elif args.ministry:
        ministries = [args.ministry]
    else:
        print("Error: --ministry <id> or --all required.", file=sys.stderr)
        sys.exit(1)

    print(f"Crawling {len(ministries)} ministr{'y' if len(ministries)==1 else 'ies'}…\n")
    for mid in ministries:
        print(f"► {mid}")
        result = asyncio.run(_crawl_ministry(mid))
        _print_crawl_result(result)
        print()


def _print_crawl_result(r: dict) -> None:
    if "error" in r:
        print(f"  ✗ {r['error']}")
        return
    print(f"  new={r['new']}  changed={r['changed']}  "
          f"unchanged={r['unchanged']}  failed={r['failed']}  "
          f"chunks={r['total_chunks']}")


def cmd_status(args: argparse.Namespace) -> None:
    store = _make_store()

    if args.ministry:
        entries = store.get_by_ministry(args.ministry)
        if not entries:
            print(f"No crawl data for ministry '{args.ministry}'.")
            return
        print(f"Ministry: {args.ministry}  ({len(entries)} URLs)\n")
        for e in entries[:50]:
            mark = "✓" if e.status == "active" else "✗"
            print(f"  {mark} [{e.doc_type:10}] {e.chunk_count:4} chunks  {e.url[:80]}")
        if len(entries) > 50:
            print(f"  … and {len(entries) - 50} more.")
    else:
        summary = store.summary()
        if not summary:
            print("No crawl data yet. Run: python crawl_cli.py crawl --ministry <id>")
            return
        print(f"{'Ministry':<15} {'Active docs':>12} {'Active chunks':>14} {'Changed':>8} {'Failed':>7}")
        print("─" * 62)
        for mid, statuses in sorted(summary.items()):
            active = statuses.get("active", {})
            changed = statuses.get("changed", {}).get("docs", 0)
            failed = statuses.get("failed", {}).get("docs", 0)
            print(f"{mid:<15} {active.get('docs', 0):>12} {active.get('chunks', 0):>14} {changed:>8} {failed:>7}")

    store.close()


def cmd_purge(args: argparse.Namespace) -> None:
    if not args.confirm:
        print("Error: --confirm required (this deletes all Qdrant points + state for the ministry).",
              file=sys.stderr)
        sys.exit(1)

    from ingest.versioning.detector import delete_document_from_qdrant
    from ingest.versioning.store import CrawlStore

    client = _make_qdrant()
    store = _make_store()

    entries = store.get_by_ministry(args.ministry)
    print(f"Purging {len(entries)} documents for ministry '{args.ministry}'…")

    doc_ids = {e.document_id for e in entries}
    for doc_id in doc_ids:
        delete_document_from_qdrant(doc_id, client)

    deleted = store.delete_ministry(args.ministry)
    print(f"✓ Removed {deleted} crawl-state entries and all Qdrant points for '{args.ministry}'.")
    store.close()


# ── Argument parser ───────────────────────────────────────────────────────────

def _build_parser() -> argparse.ArgumentParser:
    from ingest.metadata import CRAWL_REGISTRY, MINISTRY_REGISTRY

    parser = argparse.ArgumentParser(prog="crawl_cli", description="NPIP crawler CLI")
    sub = parser.add_subparsers(dest="command", required=True)

    # crawl
    p_crawl = sub.add_parser("crawl", help="Crawl ministry website(s)")
    group = p_crawl.add_mutually_exclusive_group(required=True)
    group.add_argument("--ministry", choices=sorted(CRAWL_REGISTRY.keys()),
                       help="Ministry ID to crawl")
    group.add_argument("--all", action="store_true",
                       help="Crawl all ministries with a crawl config")

    # status
    p_status = sub.add_parser("status", help="Show crawl state")
    p_status.add_argument("--ministry", choices=sorted(MINISTRY_REGISTRY.keys()),
                           help="Show detailed status for one ministry")

    # purge
    p_purge = sub.add_parser("purge", help="Delete all data for a ministry (destructive)")
    p_purge.add_argument("--ministry", required=True,
                          choices=sorted(CRAWL_REGISTRY.keys()))
    p_purge.add_argument("--confirm", action="store_true")

    return parser


if __name__ == "__main__":
    parser = _build_parser()
    args = parser.parse_args()
    {"crawl": cmd_crawl, "status": cmd_status, "purge": cmd_purge}[args.command](args)
