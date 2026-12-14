#!/usr/bin/env python3
"""
Download all PDFs listed in docs/manifest.json into the docs/ folder.

Usage:
    python download_docs.py
    python download_docs.py --manifest docs/manifest.json   # custom path
    python download_docs.py --dry-run                       # show what would be downloaded
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

MANIFEST_DEFAULT = Path(__file__).parent / "docs" / "manifest.json"
DOCS_DIR = Path(__file__).parent / "docs"


def download(url: str, dest: Path, dry_run: bool = False) -> bool:
    if dest.exists():
        size_kb = dest.stat().st_size // 1024
        print(f"  ✓ Already exists ({size_kb} KB): {dest.name}")
        return True

    if dry_run:
        print(f"  → Would download: {dest.name}")
        print(f"    from: {url}")
        return True

    print(f"  ↓ Downloading: {dest.name}")
    print(f"    from: {url[:80]}{'...' if len(url) > 80 else ''}")

    try:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (compatible; NPIP-Downloader/1.0; "
                "+https://github.com/npip) Python-urllib"
            )
        }
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = resp.read()

        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)

        size_kb = len(data) // 1024
        print(f"    ✓ Saved {size_kb} KB → {dest}")
        return True

    except Exception as exc:
        print(f"    ✗ Failed: {exc}")
        return False


def main() -> None:
    parser = argparse.ArgumentParser(description="Download PDFs from manifest")
    parser.add_argument("--manifest", default=str(MANIFEST_DEFAULT),
                        help="Path to manifest JSON file")
    parser.add_argument("--dry-run", action="store_true",
                        help="Print what would be downloaded without downloading")
    args = parser.parse_args()

    manifest_path = Path(args.manifest)
    if not manifest_path.is_file():
        print(f"Error: manifest not found: {manifest_path}", file=sys.stderr)
        sys.exit(1)

    with open(manifest_path, encoding="utf-8") as fh:
        entries = json.load(fh)

    total = len(entries)
    ok = 0
    skipped = 0
    failed = 0

    print(f"Manifest: {manifest_path} ({total} documents)\n")

    for i, entry in enumerate(entries, start=1):
        file_path = Path(entry["file_path"])
        file_url = entry.get("file_url", "")
        title = entry.get("title", file_path.name)

        print(f"[{i}/{total}] {title}")

        if not file_url:
            print(f"  ⚠ No file_url — skipped.")
            skipped += 1
            continue

        # Resolve path relative to rag-service root
        dest = Path(__file__).parent / file_path

        success = download(file_url, dest, dry_run=args.dry_run)
        if success:
            ok += 1
        else:
            failed += 1

        if not args.dry_run and i < total:
            time.sleep(0.5)  # be polite to government servers

    print(f"\n{'DRY RUN — ' if args.dry_run else ''}Done: {ok} ok, {skipped} skipped, {failed} failed.")
    print(f"PDFs saved to: {DOCS_DIR}")


if __name__ == "__main__":
    main()
