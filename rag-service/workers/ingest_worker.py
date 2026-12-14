"""
Background worker: downloads documents and runs the ingestion pipeline.

Usage:
    python -m workers.ingest_worker
    python -m workers.ingest_worker --file /path/to/document.pdf --ministry moedu

The worker picks up document URLs from the ingestion queue (Redis list),
downloads the file, extracts text (PDF→PyMuPDF, DOCX→python-docx),
chunks it, embeds with BGE-M3, and upserts to Qdrant.
"""
import asyncio
import argparse
import logging
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from ingest.pipeline import run_pipeline

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format="%(asctime)s [ingest_worker] %(levelname)s %(message)s")


async def process_url(url: str, ministry_id: str | None = None):
    logger.info("Ingesting: %s (ministry=%s)", url, ministry_id)
    result = await run_pipeline(url, ministry_id=ministry_id)
    logger.info("Done: %s chunks ingested", result.get("chunks", 0))


async def process_file(path: str, ministry_id: str | None = None):
    logger.info("Ingesting local file: %s", path)
    result = await run_pipeline(f"file://{os.path.abspath(path)}", ministry_id=ministry_id)
    logger.info("Done: %s chunks ingested", result.get("chunks", 0))


async def queue_loop():
    """Poll Redis ingestion queue indefinitely."""
    try:
        import redis.asyncio as aioredis
    except ImportError:
        logger.error("redis package not installed. Run: pip install redis")
        return

    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
    client = aioredis.from_url(redis_url)
    logger.info("Polling ingestion queue on %s …", redis_url)

    while True:
        item = await client.blpop("npip:ingest_queue", timeout=5)
        if item:
            _, payload = item
            import json
            data = json.loads(payload)
            await process_url(data["url"], ministry_id=data.get("ministry_id"))


def main():
    parser = argparse.ArgumentParser(description="NPIP ingest worker")
    parser.add_argument("--url", help="URL to ingest immediately")
    parser.add_argument("--file", help="Local file path to ingest")
    parser.add_argument("--ministry", help="Ministry ID (e.g. moedu)")
    parser.add_argument("--daemon", action="store_true", help="Run as queue consumer daemon")
    args = parser.parse_args()

    if args.daemon:
        asyncio.run(queue_loop())
    elif args.url:
        asyncio.run(process_url(args.url, ministry_id=args.ministry))
    elif args.file:
        asyncio.run(process_file(args.file, ministry_id=args.ministry))
    else:
        parser.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
