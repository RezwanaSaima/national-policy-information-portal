#!/usr/bin/env python3
"""
Knowledge-data folder ingestion script.

Scans the knowledge-data/ folder at the project root and ingests all PDF/HTML
files into Qdrant automatically.

Ministry detection (in order):
  1. Subfolder name matches a known ministry ID  → use it
     e.g.  knowledge-data/mof/budget.pdf  → ministry: mof
  2. Otherwise → ministry: "general"

Usage:
  cd rag-service
  python knowledge_ingest.py            # dry-run (shows what will be ingested)
  python knowledge_ingest.py --ingest   # actually ingest
  python knowledge_ingest.py --ingest --reset  # clear Qdrant first, then ingest
"""
from __future__ import annotations

import argparse
import logging
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from dotenv import load_dotenv
load_dotenv()

from qdrant_client import QdrantClient

from ingest.collection import COLLECTION_NAME, ensure_collection
from ingest.metadata import MINISTRY_REGISTRY, DocumentIngestionMeta
from ingest.pipeline import ingest_document

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("knowledge_ingest")

SUPPORTED_EXTENSIONS = {".pdf", ".html", ".htm"}
PROJECT_ROOT = Path(__file__).parent.parent
KNOWLEDGE_DATA = PROJECT_ROOT / "knowledge-data"


def _make_client() -> QdrantClient:
    url = os.getenv("QDRANT_URL", "http://localhost:6333")
    api_key = os.getenv("QDRANT_API_KEY", "") or None
    return QdrantClient(url=url, api_key=api_key)


def _detect_ministry(file_path: Path) -> str:
    """Use subfolder name as ministry_id if it's a valid registry key."""
    parent = file_path.parent.name.lower()
    if parent in MINISTRY_REGISTRY:
        return parent
    return "general"


def _detect_doc_type(filename: str) -> str:
    name = filename.lower()
    if any(w in name for w in ("act", "ain", "আইন")):
        return "act"
    if any(w in name for w in ("circular", "paripatra", "পরিপত্র")):
        return "circular"
    if any(w in name for w in ("gazette", "gazette")):
        return "gazette"
    if any(w in name for w in ("rule", "biddhi", "বিধি")):
        return "rule"
    if any(w in name for w in ("order", "adesh", "আদেশ")):
        return "order"
    return "policy"


def _make_title(file_path: Path) -> str:
    return file_path.stem.replace("-", " ").replace("_", " ").title()


def scan_knowledge_data() -> list[Path]:
    """Return all supported files in knowledge-data/, sorted."""
    if not KNOWLEDGE_DATA.exists():
        logger.error("knowledge-data/ folder not found at: %s", KNOWLEDGE_DATA)
        return []

    files = [
        f for f in KNOWLEDGE_DATA.rglob("*")
        if f.is_file() and f.suffix.lower() in SUPPORTED_EXTENSIONS
    ]
    return sorted(files)


def run(do_ingest: bool, do_reset: bool) -> None:
    files = scan_knowledge_data()

    if not files:
        print(f"\nNo PDF/HTML files found in: {KNOWLEDGE_DATA}")
        print("Put your PDF or HTML files there and run again.")
        return

    print(f"\nFound {len(files)} file(s) in {KNOWLEDGE_DATA}:\n")
    for f in files:
        ministry = _detect_ministry(f)
        doc_type = _detect_doc_type(f.name)
        title = _make_title(f)
        rel = f.relative_to(KNOWLEDGE_DATA)
        print(f"  {rel}  →  ministry={ministry}  type={doc_type}  title=\"{title}\"")

    if not do_ingest:
        print("\n(Dry run — pass --ingest to actually ingest these files)")
        return

    client = _make_client()

    if do_reset:
        print(f"\nResetting collection '{COLLECTION_NAME}'…")
        ensure_collection(client, recreate=True)
        print("Collection reset.\n")
    else:
        ensure_collection(client, recreate=False)

    ok = 0
    failed = 0

    for f in files:
        ministry_id = _detect_ministry(f)
        doc_type    = _detect_doc_type(f.name)
        title       = _make_title(f)

        try:
            meta = DocumentIngestionMeta(
                file_path=str(f),
                ministry_id=ministry_id,
                doc_type=doc_type,
                title=title,
                language="EN",
            )
            result = ingest_document(str(f), meta, client)
            status = result.get("status", "?")
            chunks = result.get("chunks", 0)
            pages  = result.get("pages", 0)
            mark = "✓" if status == "ok" else "⚠"
            print(f"  {mark} [{ministry_id}] {f.name} — {chunks} chunks / {pages} pages")
            ok += 1
        except Exception as exc:
            logger.error("Failed: %s — %s", f.name, exc)
            failed += 1

    print(f"\nDone: {ok} succeeded, {failed} failed.")
    print(f"Total points in Qdrant collection '{COLLECTION_NAME}': check with python ingest_cli.py stats")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ingest knowledge-data/ folder into Qdrant")
    parser.add_argument("--ingest", action="store_true", help="Actually ingest (default: dry run)")
    parser.add_argument("--reset", action="store_true", help="Clear Qdrant collection before ingesting")
    args = parser.parse_args()

    run(do_ingest=args.ingest, do_reset=args.reset)
