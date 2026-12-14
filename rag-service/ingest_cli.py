#!/usr/bin/env python3
"""
NPIP ingestion CLI

Subcommands:
  setup    — create the Qdrant collection and payload indexes
  ingest   — embed and upsert a single PDF (--file + metadata flags)
             or a JSON manifest of multiple documents (--manifest)
  stats    — show collection statistics
  reset    — drop and recreate the collection (destructive!)

Usage examples:
  python ingest_cli.py setup
  python ingest_cli.py ingest --file docs/budget2024.pdf \
      --ministry mof --type policy --title "Budget 2024" --date 2024-06-01
  python ingest_cli.py ingest --manifest docs/manifest.json
  python ingest_cli.py stats
  python ingest_cli.py reset --confirm
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import sys
from pathlib import Path

# Make the rag-service root importable regardless of working directory
sys.path.insert(0, str(Path(__file__).parent))

from dotenv import load_dotenv

load_dotenv()

from qdrant_client import QdrantClient

from ingest.collection import COLLECTION_NAME, collection_stats, ensure_collection
from ingest.metadata import MINISTRY_REGISTRY, VALID_DOC_TYPES, DocumentIngestionMeta
from ingest.pipeline import ingest_document

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("ingest_cli")


# ── Qdrant client ─────────────────────────────────────────────────────────────

def _make_client() -> QdrantClient:
    url = os.getenv("QDRANT_URL", "http://localhost:6333")
    api_key = os.getenv("QDRANT_API_KEY", "") or None
    return QdrantClient(url=url, api_key=api_key)


# ── Subcommand handlers ───────────────────────────────────────────────────────

def cmd_setup(args: argparse.Namespace) -> None:
    client = _make_client()
    created = ensure_collection(client, recreate=False)
    if created:
        print(f"✓ Collection '{COLLECTION_NAME}' created successfully.")
    else:
        print(f"✓ Collection '{COLLECTION_NAME}' already exists — nothing to do.")


def cmd_ingest(args: argparse.Namespace) -> None:
    client = _make_client()

    if args.manifest:
        _ingest_manifest(client, Path(args.manifest))
    else:
        if not args.file:
            print("Error: --file or --manifest is required.", file=sys.stderr)
            sys.exit(1)
        if not args.ministry:
            print("Error: --ministry is required for --file ingestion.", file=sys.stderr)
            sys.exit(1)
        if not args.type:
            print("Error: --type is required for --file ingestion.", file=sys.stderr)
            sys.exit(1)
        if not args.title:
            print("Error: --title is required for --file ingestion.", file=sys.stderr)
            sys.exit(1)

        meta = DocumentIngestionMeta(
            file_path=args.file,
            ministry_id=args.ministry,
            doc_type=args.type,
            title=args.title,
            title_bn=args.title_bn,
            date=args.date,
            language=args.language,
            file_url=args.url,
        )
        result = ingest_document(args.file, meta, client)
        _print_result(result)


def _ingest_manifest(client: QdrantClient, manifest_path: Path) -> None:
    """
    JSON manifest format:
    [
      {
        "file_path": "docs/budget2024.pdf",
        "ministry_id": "mof",
        "doc_type": "policy",
        "title": "National Budget 2024-25",
        "title_bn": "জাতীয় বাজেট ২০২৪-২৫",
        "date": "2024-06-01",
        "language": "EN+BN",
        "file_url": "https://mof.gov.bd/budget2024.pdf"
      },
      ...
    ]
    """
    if not manifest_path.is_file():
        print(f"Error: manifest not found: {manifest_path}", file=sys.stderr)
        sys.exit(1)

    with open(manifest_path, encoding="utf-8") as fh:
        entries = json.load(fh)

    if not isinstance(entries, list):
        print("Error: manifest must be a JSON array.", file=sys.stderr)
        sys.exit(1)

    print(f"Ingesting {len(entries)} document(s) from manifest: {manifest_path.name}")
    ok = 0
    failed = 0

    for i, entry in enumerate(entries, start=1):
        try:
            meta = DocumentIngestionMeta(**entry)
            result = ingest_document(entry["file_path"], meta, client)
            _print_result(result)
            ok += 1
        except Exception as exc:
            logger.error("[%d/%d] Failed: %s — %s", i, len(entries), entry.get("title", "?"), exc)
            failed += 1

    print(f"\nDone: {ok} succeeded, {failed} failed.")


def _print_result(result: dict) -> None:
    status = result.get("status", "?")
    chunks = result.get("chunks", 0)
    pages = result.get("pages", 0)
    doc_id = result.get("document_id", "?")
    fname = result.get("file", "?")
    ministry = result.get("ministry_id", "?")

    mark = "✓" if status == "ok" else "⚠"
    print(f"  {mark} [{ministry}] {fname} — {chunks} chunks / {pages} pages (id={doc_id})")


def cmd_stats(args: argparse.Namespace) -> None:
    client = _make_client()
    stats = collection_stats(client)

    if not stats["exists"]:
        print(f"Collection '{COLLECTION_NAME}' does not exist. Run: python ingest_cli.py setup")
        return

    print(f"Collection  : {stats['collection']}")
    print(f"Status      : {stats['status']}")
    print(f"Points      : {stats.get('points_count', 'N/A')}")
    print(f"Vectors     : {stats.get('vectors_count', 'N/A')}")
    print(f"Dense dim   : {stats.get('dense_dim', 'N/A')}")


def cmd_reset(args: argparse.Namespace) -> None:
    if not args.confirm:
        print("Error: --confirm is required for reset (this drops all data).", file=sys.stderr)
        sys.exit(1)

    client = _make_client()
    print(f"Dropping and recreating collection '{COLLECTION_NAME}'…")
    ensure_collection(client, recreate=True)
    print(f"✓ Collection '{COLLECTION_NAME}' reset — all documents deleted.")


# ── Argument parser ───────────────────────────────────────────────────────────

def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="ingest_cli",
        description="NPIP document ingestion CLI",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    # setup
    sub.add_parser("setup", help="Create Qdrant collection and payload indexes")

    # ingest
    p_ingest = sub.add_parser("ingest", help="Embed and upsert PDF document(s)")
    p_ingest.add_argument("--file", help="Path to a single PDF file")
    p_ingest.add_argument("--manifest", help="Path to a JSON manifest file")
    p_ingest.add_argument("--ministry",
                          choices=sorted(MINISTRY_REGISTRY.keys()),
                          help="Ministry ID (required for --file)")
    p_ingest.add_argument("--type",
                          choices=sorted(VALID_DOC_TYPES),
                          help="Document type (required for --file)")
    p_ingest.add_argument("--title", help="English title (required for --file)")
    p_ingest.add_argument("--title-bn", dest="title_bn", help="Bangla title")
    p_ingest.add_argument("--date", help="Date in YYYY-MM-DD format")
    p_ingest.add_argument("--language", default="EN",
                          choices=["EN", "BN", "EN+BN"],
                          help="Document language (default: EN)")
    p_ingest.add_argument("--url", help="Public URL of the source PDF")

    # stats
    sub.add_parser("stats", help="Show collection statistics")

    # reset
    p_reset = sub.add_parser("reset", help="Drop and recreate the collection (destructive!)")
    p_reset.add_argument("--confirm", action="store_true",
                         help="Required confirmation flag")

    return parser


if __name__ == "__main__":
    parser = _build_parser()
    args = parser.parse_args()

    commands = {
        "setup":  cmd_setup,
        "ingest": cmd_ingest,
        "stats":  cmd_stats,
        "reset":  cmd_reset,
    }
    commands[args.command](args)
