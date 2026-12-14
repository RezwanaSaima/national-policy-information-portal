"""
Async BFS web crawler for Bangladesh government ministry websites.

Handles both HTML pages and PDF documents:
  HTML — text extracted with trafilatura (strips nav/footer/ads)
  PDF  — text extracted with pypdf page by page

Respects robots.txt, rate-limits per domain, and avoids re-fetching
pages that have not changed (HTTP 304 / ETag / Last-Modified).
"""
from __future__ import annotations

import hashlib
import io
import logging
from collections import deque
from dataclasses import dataclass, field
from urllib.parse import urlparse

import httpx
import trafilatura

from ingest.crawler.link_extractor import extract_links, infer_doc_type
from ingest.crawler.rate_limiter import TokenBucketLimiter
from ingest.crawler.robots import USER_AGENT, is_allowed
from ingest.crawler.sitemap import discover_sitemap_urls
from ingest.crawler.ssrf_guard import SSRFError, validate_url
from ingest.metadata import CrawlConfig

logger = logging.getLogger(__name__)

_LIMITER = TokenBucketLimiter(rate=1.0, burst=2)

_MAX_RESPONSE_BYTES = 5 * 1024 * 1024   # 5 MB
_PDF_MAGIC = b"%PDF-"                    # magic bytes for valid PDFs

HEADERS = {
    "User-Agent": USER_AGENT,
    "Accept": "text/html,application/xhtml+xml,application/pdf,*/*;q=0.8",
    "Accept-Language": "en,bn;q=0.9",
}


@dataclass
class CrawledDocument:
    """A single fetched document, ready for chunking and ingestion."""
    url: str
    document_id: str              # SHA-1 of URL — stable across re-crawls
    ministry_id: str
    doc_type: str
    title: str
    language: str                 # EN | BN | EN+BN
    content: str                  # plain text
    content_hash: str             # SHA-256 of content
    etag: str | None
    last_modified: str | None
    is_pdf: bool
    depth: int


@dataclass
class _QueueItem:
    url: str
    depth: int
    doc_type_hint: str = "policy"


def _url_id(url: str) -> str:
    return hashlib.sha1(url.encode()).hexdigest()[:16]


def _content_hash(data: bytes | str) -> str:
    raw = data if isinstance(data, bytes) else data.encode()
    return hashlib.sha256(raw).hexdigest()


def _extract_pdf_text(data: bytes) -> str:
    """Extract all text from a PDF byte-stream using pypdf."""
    import pypdf

    pages: list[str] = []
    with pypdf.PdfReader(io.BytesIO(data)) as reader:
        for page in reader.pages:
            text = page.extract_text() or ""
            if text.strip():
                pages.append(text.strip())
    return "\n\n".join(pages)


def _extract_html_text(html: str, url: str) -> tuple[str, str]:
    """
    Extract (title, body_text) from HTML using trafilatura.
    Falls back to empty string if extraction yields nothing.
    """
    result = trafilatura.extract(
        html,
        url=url,
        include_tables=True,
        include_links=False,
        include_images=False,
        output_format="txt",
        with_metadata=True,
        favor_recall=True,    # prefer more text over precision for policy docs
    )
    if result is None:
        return "", ""

    # trafilatura returns str or a metadata object depending on with_metadata
    # When with_metadata=True it still returns str but sets internal metadata
    title = trafilatura.extract(html, url=url, include_tables=True,
                                output_format="txt") or ""

    # Try to grab the page <title> as a fallback title
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(html, "lxml")
    page_title = ""
    if soup.title and soup.title.string:
        page_title = soup.title.string.strip()

    return page_title, result


def _detect_language(url: str, text: str) -> str:
    """Heuristic language detection based on Bangla Unicode range."""
    bangla_chars = sum(1 for c in text if "ঀ" <= c <= "৿")
    ascii_words = sum(1 for c in text if c.isascii() and c.isalpha())
    if bangla_chars > 50 and ascii_words > 50:
        return "EN+BN"
    if bangla_chars > 50:
        return "BN"
    return "EN"


class AsyncCrawler:
    """
    BFS crawler for one ministry.

    Usage:
        crawler = AsyncCrawler(ministry_id="mof", config=CRAWL_REGISTRY["mof"])
        async for doc in crawler.crawl(known_etags):
            ...process doc...
    """

    def __init__(
        self,
        ministry_id: str,
        config: CrawlConfig,
        known_etags: dict[str, str] | None = None,
        known_hashes: dict[str, str] | None = None,
    ) -> None:
        self._ministry_id = ministry_id
        self._config = config
        self._known_etags = known_etags or {}      # url → etag
        self._known_hashes = known_hashes or {}    # url → content_hash

    async def crawl(self):
        """Async generator — yields CrawledDocument for each new/changed page."""
        config = self._config
        visited: set[str] = set()

        # SSRF gate: validate every seed URL before any network request
        safe_seeds: list[_QueueItem] = []
        for u in config.seed_urls:
            try:
                validate_url(u)
                safe_seeds.append(_QueueItem(url=u, depth=0))
            except SSRFError as exc:
                logger.error("Seed URL rejected by SSRF guard: %s — %s", u, exc)

        queue: deque[_QueueItem] = deque(safe_seeds)

        timeout = httpx.Timeout(30.0, connect=10.0)
        async with httpx.AsyncClient(
            headers=HEADERS,
            timeout=timeout,
            follow_redirects=True,
            verify=False,           # some .gov.bd sites have cert issues
        ) as client:

            # ── Sitemap discovery: add sitemap URLs to BFS queue ──────────
            for seed in [item.url for item in safe_seeds]:
                sitemap_urls = await discover_sitemap_urls(seed, client)
                for su in sitemap_urls:
                    if su not in visited:
                        try:
                            validate_url(su)
                            queue.append(_QueueItem(url=su, depth=1))
                        except SSRFError:
                            pass
            logger.info(
                "Queue size after sitemap discovery: %d URLs", len(queue)
            )

            while queue:
                item = queue.popleft()
                url = item.url

                if url in visited:
                    continue
                visited.add(url)

                parsed = urlparse(url)
                domain = parsed.netloc

                # ── SSRF guard (re-check in case queue was populated externally) ─
                try:
                    validate_url(url)
                except SSRFError as exc:
                    logger.warning("URL rejected by SSRF guard: %s — %s", url, exc)
                    continue

                # ── robots.txt check ──────────────────────────────────────
                if not await is_allowed(url, client):
                    logger.debug("robots.txt disallows: %s", url)
                    continue

                # ── rate limit ────────────────────────────────────────────
                await _LIMITER.wait(domain)

                # ── build conditional request headers ─────────────────────
                req_headers: dict[str, str] = {}
                if url in self._known_etags:
                    req_headers["If-None-Match"] = self._known_etags[url]

                is_pdf = url.lower().endswith(".pdf") or "/pdf/" in url.lower()

                try:
                    resp = await client.get(url, headers=req_headers)
                except Exception as exc:
                    logger.warning("Fetch error %s: %s", url, exc)
                    continue

                # ── 304 Not Modified — skip ───────────────────────────────
                if resp.status_code == 304:
                    logger.debug("304 Not Modified: %s", url)
                    continue

                if resp.status_code != 200:
                    logger.debug("HTTP %d: %s", resp.status_code, url)
                    continue

                # ── Redirect destination validation ───────────────────────
                final_url = str(resp.url)
                if final_url != url:
                    try:
                        validate_url(final_url)
                    except SSRFError as exc:
                        logger.warning("Redirect destination rejected: %s — %s", final_url, exc)
                        continue

                # ── Response size guard ───────────────────────────────────
                content_length = resp.headers.get("content-length")
                if content_length and int(content_length) > _MAX_RESPONSE_BYTES:
                    logger.debug("Response too large (%s bytes), skipping: %s", content_length, url)
                    continue

                content_type = resp.headers.get("content-type", "").lower()
                etag = resp.headers.get("etag")
                last_modified = resp.headers.get("last-modified")

                # ── PDF document ──────────────────────────────────────────
                if is_pdf or "pdf" in content_type:
                    data = resp.content
                    if len(data) > _MAX_RESPONSE_BYTES:
                        logger.debug("PDF too large (%d bytes), skipping: %s", len(data), url)
                        continue
                    if not data[:5] == _PDF_MAGIC:
                        logger.debug("Not a valid PDF (bad magic bytes): %s", url)
                        continue
                    chash = _content_hash(data)

                    if self._known_hashes.get(url) == chash:
                        logger.debug("Unchanged PDF: %s", url)
                        continue

                    text = _extract_pdf_text(data)
                    if not text.strip():
                        logger.debug("Empty PDF: %s", url)
                        continue

                    lang = _detect_language(url, text)
                    doc_type = item.doc_type_hint
                    title = parsed.path.split("/")[-1].replace("-", " ").replace("_", " ").replace(".pdf", "")

                    yield CrawledDocument(
                        url=url,
                        document_id=_url_id(url),
                        ministry_id=self._ministry_id,
                        doc_type=doc_type,
                        title=title,
                        language=lang,
                        content=text,
                        content_hash=chash,
                        etag=etag,
                        last_modified=last_modified,
                        is_pdf=True,
                        depth=item.depth,
                    )
                    continue

                # ── HTML page ─────────────────────────────────────────────
                if "html" not in content_type:
                    continue

                if len(resp.content) > _MAX_RESPONSE_BYTES:
                    logger.debug("HTML too large (%d bytes), skipping: %s", len(resp.content), url)
                    continue

                html = resp.text
                chash = _content_hash(html)

                page_title, body_text = _extract_html_text(html, url)

                # Extract links before deciding to skip (always follow links)
                if item.depth < config.max_depth:
                    pdf_links, html_links = extract_links(
                        html, url,
                        allowed_domains=set(config.allowed_domains),
                        allowed_path_prefixes=config.allowed_path_prefixes,
                    )
                    for pdf_url, pdf_type in pdf_links:
                        if pdf_url not in visited:
                            try:
                                validate_url(pdf_url)
                                queue.append(_QueueItem(url=pdf_url, depth=item.depth + 1, doc_type_hint=pdf_type))
                            except SSRFError:
                                logger.debug("PDF link rejected by SSRF guard: %s", pdf_url)
                    for html_url in html_links:
                        if html_url not in visited:
                            try:
                                validate_url(html_url)
                                queue.append(_QueueItem(url=html_url, depth=item.depth + 1))
                            except SSRFError:
                                logger.debug("HTML link rejected by SSRF guard: %s", html_url)

                # Skip unchanged HTML content
                if self._known_hashes.get(url) == chash:
                    logger.debug("Unchanged HTML: %s", url)
                    continue

                if not body_text or len(body_text.strip()) < 200:
                    logger.debug("Too short, skipping: %s", url)
                    continue

                lang = _detect_language(url, body_text)
                doc_type = infer_doc_type(url, page_title)

                yield CrawledDocument(
                    url=url,
                    document_id=_url_id(url),
                    ministry_id=self._ministry_id,
                    doc_type=doc_type,
                    title=page_title or parsed.path.split("/")[-1],
                    language=lang,
                    content=body_text,
                    content_hash=chash,
                    etag=etag,
                    last_modified=last_modified,
                    is_pdf=False,
                    depth=item.depth,
                )
