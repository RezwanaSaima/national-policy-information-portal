"""
Extract URLs and infer document type from HTML pages of Bangladesh ministry sites.

Returns two lists:
  pdf_links   — direct PDF download URLs found on the page
  html_links  — internal HTML page URLs worth following
"""
from __future__ import annotations

import re
from urllib.parse import urljoin, urlparse

from bs4 import BeautifulSoup

# URL patterns that indicate a document type
_TYPE_PATTERNS: list[tuple[re.Pattern, str]] = [
    (re.compile(r"circular|paripatra|পরিপত্র", re.I),   "circular"),
    (re.compile(r"gazette|গেজেট",               re.I),   "gazette"),
    (re.compile(r"\bact\b|আইন",                re.I),   "act"),
    (re.compile(r"\brule\b|বিধিমালা",           re.I),   "rule"),
    (re.compile(r"\border\b|আদেশ",              re.I),   "order"),
    (re.compile(r"policy|নীতি",                 re.I),   "policy"),
]


def infer_doc_type(url: str, text: str = "") -> str:
    """Guess document type from URL path and surrounding anchor text."""
    combined = url + " " + text
    for pattern, doc_type in _TYPE_PATTERNS:
        if pattern.search(combined):
            return doc_type
    return "policy"


def extract_links(
    html: str,
    base_url: str,
    allowed_domains: set[str],
    allowed_path_prefixes: list[str],
) -> tuple[list[tuple[str, str]], list[str]]:
    """
    Parse html and return:
      pdf_links  — list of (absolute_url, inferred_doc_type)
      html_links — list of absolute URLs of internal pages to follow
    """
    soup = BeautifulSoup(html, "lxml")
    pdf_links: list[tuple[str, str]] = []
    html_links: list[str] = []

    for tag in soup.find_all("a", href=True):
        href: str = tag["href"].strip()
        if not href or href.startswith(("#", "javascript:", "mailto:")):
            continue

        abs_url = urljoin(base_url, href)
        parsed = urlparse(abs_url)

        if parsed.scheme not in ("http", "https"):
            continue

        domain = parsed.netloc.lstrip("www.")
        if not any(domain.endswith(d.lstrip("www.")) for d in allowed_domains):
            continue

        anchor_text = tag.get_text(" ", strip=True)

        if abs_url.lower().endswith(".pdf") or "/pdf/" in abs_url.lower():
            pdf_links.append((abs_url, infer_doc_type(abs_url, anchor_text)))
        elif any(parsed.path.startswith(p) for p in allowed_path_prefixes):
            html_links.append(abs_url)

    return pdf_links, html_links
