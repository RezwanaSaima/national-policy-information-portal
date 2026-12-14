"""
Sitemap parser for government ministry websites.

Tries /sitemap.xml and /sitemap_index.xml. Handles sitemap index files
(lists of sitemaps) and regular sitemaps (lists of page URLs).
All discovered URLs are validated through SSRF guard before being returned.
"""
from __future__ import annotations

import logging
from urllib.parse import urljoin, urlparse
from xml.etree import ElementTree

import httpx

from ingest.crawler.ssrf_guard import SSRFError, validate_url

logger = logging.getLogger(__name__)

_SITEMAP_NS = {
    "sm":  "http://www.sitemaps.org/schemas/sitemap/0.9",
    "idx": "http://www.sitemaps.org/schemas/sitemap/0.9",
}

_CANDIDATE_PATHS = ["/sitemap.xml", "/sitemap_index.xml", "/sitemap/sitemap.xml"]


async def discover_sitemap_urls(
    base_url: str,
    client: httpx.AsyncClient,
    max_urls: int = 500,
) -> list[str]:
    """
    Fetch and parse sitemaps for base_url.
    Returns a de-duplicated list of page URLs (SSRF-safe, .gov.bd only).
    """
    origin = _origin(base_url)
    candidates = [urljoin(origin, path) for path in _CANDIDATE_PATHS]

    sitemap_urls: list[str] = []
    for url in candidates:
        found = await _fetch_sitemap(url, client, depth=0, max_urls=max_urls)
        if found:
            sitemap_urls.extend(found)
            break  # stop at first successful sitemap

    # De-duplicate and SSRF-validate
    seen: set[str] = set()
    safe: list[str] = []
    for u in sitemap_urls:
        if u in seen:
            continue
        seen.add(u)
        try:
            validate_url(u)
            safe.append(u)
        except SSRFError:
            logger.debug("Sitemap URL blocked by SSRF guard: %s", u)
        if len(safe) >= max_urls:
            break

    logger.info("Sitemap discovery for %s: %d URLs found", origin, len(safe))
    return safe


async def _fetch_sitemap(
    url: str,
    client: httpx.AsyncClient,
    depth: int,
    max_urls: int,
) -> list[str]:
    """Recursively fetch a sitemap or sitemap index. Max depth = 2."""
    if depth > 2:
        return []

    try:
        validate_url(url)
    except SSRFError:
        return []

    try:
        resp = await client.get(url, timeout=15, follow_redirects=True)
        if resp.status_code != 200:
            return []
        content = resp.text
    except Exception as exc:
        logger.debug("Could not fetch sitemap %s: %s", url, exc)
        return []

    try:
        root = ElementTree.fromstring(content)
    except ElementTree.ParseError:
        logger.debug("Could not parse XML from %s", url)
        return []

    tag = root.tag.lower()

    # Sitemap index — contains <sitemap><loc>…</loc></sitemap>
    if "sitemapindex" in tag:
        child_urls: list[str] = []
        for sitemap_el in root.iter():
            if sitemap_el.tag.endswith("}loc") or sitemap_el.tag == "loc":
                loc = (sitemap_el.text or "").strip()
                if loc:
                    child_urls.append(loc)
        result: list[str] = []
        for child_url in child_urls[:20]:  # limit child sitemaps
            result.extend(
                await _fetch_sitemap(child_url, client, depth + 1, max_urls)
            )
            if len(result) >= max_urls:
                break
        return result

    # Regular sitemap — contains <url><loc>…</loc></url>
    if "urlset" in tag:
        urls: list[str] = []
        for url_el in root.iter():
            if url_el.tag.endswith("}loc") or url_el.tag == "loc":
                loc = (url_el.text or "").strip()
                if loc:
                    urls.append(loc)
        return urls[:max_urls]

    return []


def _origin(url: str) -> str:
    p = urlparse(url)
    return f"{p.scheme}://{p.netloc}"
