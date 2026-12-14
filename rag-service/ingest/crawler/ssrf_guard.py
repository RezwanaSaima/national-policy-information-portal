"""
SSRF protection for the government website crawler.

Every URL must pass this check before it is fetched or added to the queue.
Two layers of protection:
  1. Domain allowlist  — only .gov.bd hostnames are permitted
  2. IP-level block    — reject private, loopback, link-local, reserved ranges

Call `validate_url(url)` — raises `SSRFError` on failure.
"""
from __future__ import annotations

import ipaddress
import logging
import socket
from urllib.parse import urlparse

logger = logging.getLogger(__name__)

_MAX_URL_LEN = 2048


class SSRFError(ValueError):
    """Raised when a URL is unsafe to fetch."""


def _is_govbd_domain(hostname: str) -> bool:
    h = hostname.lower().lstrip("www.")
    return h == "gov.bd" or h.endswith(".gov.bd")


def _ip_is_safe(ip_str: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip_str)
    except ValueError:
        return False  # unparseable address → deny
    return not (
        addr.is_private
        or addr.is_loopback
        or addr.is_link_local
        or addr.is_multicast
        or addr.is_reserved
        or addr.is_unspecified
    )


def validate_url(url: str) -> None:
    """
    Raise SSRFError if the URL is not safe to fetch.

    Called for every seed URL before crawl starts and for every extracted
    link before it is added to the BFS queue.  Also called after httpx
    resolves redirects (on resp.url) to catch open-redirect chains.
    """
    if len(url) > _MAX_URL_LEN:
        raise SSRFError(f"URL too long ({len(url)} > {_MAX_URL_LEN} chars)")

    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        raise SSRFError(f"Disallowed scheme: {parsed.scheme!r}")

    hostname = parsed.hostname
    if not hostname:
        raise SSRFError("URL has no hostname")

    # Primary gate: domain allowlist
    if not _is_govbd_domain(hostname):
        raise SSRFError(f"Domain not in .gov.bd allowlist: {hostname!r}")

    # Secondary gate: reject private/reserved IPs (blocks DNS-rebinding too)
    try:
        results = socket.getaddrinfo(hostname, None, proto=socket.IPPROTO_TCP)
    except socket.gaierror as exc:
        raise SSRFError(f"DNS resolution failed for {hostname!r}: {exc}") from exc

    for _family, _type, _proto, _canon, sockaddr in results:
        ip = sockaddr[0]
        if not _ip_is_safe(ip):
            raise SSRFError(
                f"Hostname {hostname!r} resolves to private/reserved IP {ip!r}"
            )

    logger.debug("SSRF check passed: %s", url)
