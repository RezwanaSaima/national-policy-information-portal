"""
robots.txt compliance checker.

Fetches and caches each domain's robots.txt, then answers is_allowed(url).
Uses the standard library urllib.robotparser — no extra dependencies.
"""
from __future__ import annotations

import logging
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser

import httpx

logger = logging.getLogger(__name__)

USER_AGENT = "NPIP-Crawler/1.0 (National Policy Information Portal; research use)"

_cache: dict[str, RobotFileParser] = {}


async def is_allowed(url: str, client: httpx.AsyncClient) -> bool:
    """Return True if USER_AGENT is allowed to fetch url per robots.txt."""
    parsed = urlparse(url)
    base = f"{parsed.scheme}://{parsed.netloc}"
    robots_url = f"{base}/robots.txt"

    if base not in _cache:
        rp = RobotFileParser()
        rp.set_url(robots_url)
        try:
            resp = await client.get(robots_url, timeout=10)
            if resp.status_code == 200:
                rp.parse(resp.text.splitlines())
            else:
                rp.allow_all = True
        except Exception:
            rp.allow_all = True
        _cache[base] = rp
        logger.debug("Loaded robots.txt for %s", base)

    return _cache[base].can_fetch(USER_AGENT, url)
