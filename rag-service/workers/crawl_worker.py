"""
Background worker: crawls ministry websites and queues documents for ingestion.

Usage:
    python -m workers.crawl_worker --ministry moedu --depth 3
    python -m workers.crawl_worker --all --depth 2

The worker polls a Redis job queue, crawls URLs from the seed list,
extracts document links (PDF/DOC/DOCX), and writes them into the
ingestion queue for the ingest_worker to process.
"""
import asyncio
import argparse
import logging
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from ingest.crawler.crawler import WebCrawler

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format="%(asctime)s [crawl_worker] %(levelname)s %(message)s")

MINISTRY_SEEDS = {
    "moedu":  ["https://moedu.gov.bd"],
    "mohfw":  ["https://mohfw.gov.bd"],
    "mof":    ["https://mof.gov.bd"],
    "mopa":   ["https://mopa.gov.bd"],
    "molaw":  ["https://molaw.gov.bd"],
    "mofa":   ["https://mofa.gov.bd"],
    "moha":   ["https://moha.gov.bd"],
    "mocom":  ["https://mincom.gov.bd"],
    "moagri": ["https://moa.gov.bd"],
}


async def crawl_ministry(ministry_key: str, max_depth: int = 2, max_pages: int = 500):
    seeds = MINISTRY_SEEDS.get(ministry_key)
    if not seeds:
        logger.error("Unknown ministry key: %s", ministry_key)
        return

    logger.info("Starting crawl for %s (depth=%d, max_pages=%d)", ministry_key, max_depth, max_pages)
    crawler = WebCrawler(max_depth=max_depth, max_pages=max_pages)
    results = await crawler.crawl(seeds)
    logger.info("Crawl complete for %s: %d pages, %d docs", ministry_key, results.get("pages", 0), results.get("docs", 0))


async def crawl_all(max_depth: int = 2):
    tasks = [crawl_ministry(key, max_depth=max_depth) for key in MINISTRY_SEEDS]
    await asyncio.gather(*tasks)


def main():
    parser = argparse.ArgumentParser(description="NPIP crawl worker")
    parser.add_argument("--ministry", help="Ministry key to crawl (e.g. moedu)")
    parser.add_argument("--all", action="store_true", help="Crawl all ministries")
    parser.add_argument("--depth", type=int, default=2, help="Maximum crawl depth")
    parser.add_argument("--max-pages", type=int, default=500, help="Maximum pages per ministry")
    args = parser.parse_args()

    if args.all:
        asyncio.run(crawl_all(max_depth=args.depth))
    elif args.ministry:
        asyncio.run(crawl_ministry(args.ministry, max_depth=args.depth, max_pages=args.max_pages))
    else:
        parser.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
