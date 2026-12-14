"""
Document text extraction with structure detection.

Supported formats:
  PDF  — PyMuPDF (fitz) for font-size-based heading detection
         pypdf as fallback when fitz is unavailable
  HTML — BeautifulSoup structural parsing (h1-h4 become section boundaries)

Returns ExtractedDocument with a list of DocumentSection objects so the
chunker can emit section-aware chunks rather than blindly slicing by
character count.
"""
from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

# ── Constants ─────────────────────────────────────────────────────────────────
MAX_HEADING_CHARS = 120
HEADING_FONT_RATIO = 1.12       # span.size > body_size * ratio → heading candidate

# Bengali Unicode block: U+0980–U+09FF (also covers some extended ranges)
_BN_CHAR_RE = re.compile(r"[ঀ-৿]")

# Common Bangladesh government document section markers (used as regex fallback)
_HEADING_RE = re.compile(
    r"""^(?:
        (?:CHAPTER|SECTION|PART|ARTICLE|SCHEDULE|ANNEXURE?)\s+
        (?:[IVXLCDM]+|[A-Z]|\d+(?:\.\d+)*)
      |
        (?:অধ্যায়|ধারা|অনুচ্ছেদ|পরিচ্ছেদ|তফসিল|উপ-ধারা)\s*[\d০-৯]+
      |
        \d{1,2}(?:\.\d{1,2}){0,2}\.?\s+[A-Zঀ-৿].{3,100}
      |
        [A-Z][A-Z\s,&\-]{4,100}[A-Z]          # ALL CAPS line
    )$""",
    re.VERBOSE | re.MULTILINE | re.UNICODE,
)

# Date pattern — returns YYYY-MM-DD when possible
_DATE_RE = re.compile(
    r"""
    (?:
        (\d{4})-(\d{2})-(\d{2})                               # YYYY-MM-DD
      | (\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})            # DD/MM/YYYY
      | (\d{1,2})\s+
        (January|February|March|April|May|June|July|
         August|September|October|November|December)\s+(\d{4}) # DD Month YYYY
    )
    """,
    re.VERBOSE | re.IGNORECASE,
)
_MONTH_NUM: dict[str, int] = {
    "january":1,"february":2,"march":3,"april":4,"may":5,"june":6,
    "july":7,"august":8,"september":9,"october":10,"november":11,"december":12,
}

# HTML boilerplate elements to strip
_STRIP_TAGS = frozenset({
    "script","style","nav","header","footer","aside","noscript",
    "form","button","select","iframe","figure","figcaption",
})
# Where to look for the main content area (tried in order)
_CONTENT_SELECTORS: list[tuple[str, dict | None]] = [
    ("main",    None),
    ("article", None),
    ("div",     {"class": re.compile(r"\b(content|entry|post|body-content)\b", re.I)}),
    ("div",     {"class": re.compile(r"\bpanel-body\b", re.I)}),
    ("div",     {"id":    re.compile(r"\b(content|main|body)\b", re.I)}),
    ("body",    None),
]
_HEADING_TAGS  = frozenset({"h1","h2","h3","h4","h5","h6"})
_BLOCK_TAGS    = frozenset({"p","li","td","th","blockquote","pre","dd","dt","caption"})


# ── Data structures ───────────────────────────────────────────────────────────

@dataclass
class DocumentSection:
    """One logical section of a document."""
    heading: Optional[str]      # None for preamble / intro content
    content: str                # body text (heading line NOT duplicated here)
    page_start: Optional[int] = None
    page_end:   Optional[int] = None
    level: int = 1              # heading depth: h1=1 … h6=6


@dataclass
class ExtractedDocument:
    title: str
    sections: list[DocumentSection]
    source_type: str            # "pdf" | "html"
    page_count: int
    language: str               # "EN" | "BN" | "EN+BN"
    raw_text: str               # full plain text (for metadata scanning)

    @property
    def word_count(self) -> int:
        return len(self.raw_text.split())


# ── Shared utilities ──────────────────────────────────────────────────────────

def detect_language(text: str) -> str:
    """
    Heuristic language detection by Bengali Unicode ratio.
    Returns: "EN" | "BN" | "EN+BN"
    """
    chars = text.replace(" ", "")
    if not chars:
        return "EN"
    bn = len(_BN_CHAR_RE.findall(chars))
    ratio = bn / len(chars)
    if ratio > 0.25:
        return "BN"
    if ratio > 0.05:
        return "EN+BN"
    return "EN"


def detect_date(text: str) -> Optional[str]:
    """Return the first plausible date in the text as YYYY-MM-DD (or YYYY)."""
    snippet = text[:3000]
    for m in _DATE_RE.finditer(snippet):
        g = m.groups()
        try:
            if g[0]:                                   # YYYY-MM-DD
                return f"{g[0]}-{g[1]}-{g[2]}"
            if g[3]:                                   # DD/MM/YYYY
                return f"{g[5]}-{int(g[4]):02d}-{int(g[3]):02d}"
            if g[6]:                                   # DD Month YYYY
                mn = _MONTH_NUM.get(g[7].lower(), 0)
                if mn:
                    return f"{g[8]}-{mn:02d}-{int(g[6]):02d}"
        except (TypeError, ValueError, IndexError):
            continue
    return None


def detect_doc_type(url: str, title: str) -> str:
    """Infer document type from URL and title keywords."""
    text = (url + " " + title).lower()
    if any(k in text for k in ("circular", "পরিপত্র", "circulars")):
        return "circular"
    if any(k in text for k in ("gazette", "গেজেট")):
        return "gazette"
    if any(k in text for k in ("act", "আইন", "/act")):
        return "act"
    if any(k in text for k in ("rule", "বিধি", "/rule", "rules")):
        return "rule"
    if any(k in text for k in ("order", "আদেশ")):
        return "order"
    return "policy"


# ── PDF extraction ────────────────────────────────────────────────────────────

def extract_pdf(path: Path) -> ExtractedDocument:
    """
    Structure-aware PDF extraction.
    Primary: PyMuPDF (fitz) with font-size heading detection.
    Fallback: pypdf with regex heading detection.
    """
    try:
        import fitz  # noqa: F401 — just checking availability
        return _fitz_extract(path)
    except ImportError:
        logger.warning("PyMuPDF not installed; falling back to pypdf")
        return _pypdf_extract(path)


def _fitz_extract(path: Path) -> ExtractedDocument:
    import fitz

    doc = fitz.open(str(path))
    page_count = len(doc)

    # ── Collect all spans for body-size computation ───────────────────────────
    all_blocks_flat: list[dict] = []
    per_page: list[tuple[int, list[dict]]] = []
    for page_num, page in enumerate(doc, start=1):
        blks = page.get_text("dict")["blocks"]
        per_page.append((page_num, blks))
        all_blocks_flat.extend(blks)

    body_size = _fitz_median_size(all_blocks_flat)
    logger.debug("PDF body font size: %.1f pt — %s", body_size, path.name)

    # ── Build flat (page, text, is_heading) sequence ─────────────────────────
    flat: list[tuple[int, str, bool]] = []
    for page_num, blks in per_page:
        for blk in blks:
            if blk.get("type") != 0:    # skip image blocks
                continue
            for line in blk.get("lines", []):
                spans = line.get("spans", [])
                line_text = "".join(s.get("text","") for s in spans).strip()
                if not line_text:
                    continue
                lead_span = next((s for s in spans if s.get("text","").strip()), None)
                is_hdg = lead_span is not None and _fitz_is_heading(lead_span, body_size)
                flat.append((page_num, line_text, is_hdg))

    sections = _group_into_sections(flat)

    title = _pick_title(sections, path.stem)
    raw = _sections_to_raw(sections)
    doc.close()

    return ExtractedDocument(
        title=title,
        sections=sections,
        source_type="pdf",
        page_count=page_count,
        language=detect_language(raw),
        raw_text=raw,
    )


def _fitz_median_size(blocks: list[dict]) -> float:
    sizes = []
    for blk in blocks:
        if blk.get("type") != 0:
            continue
        for line in blk.get("lines", []):
            for span in line.get("spans", []):
                if span.get("text","").strip():
                    sizes.append(span["size"])
    if not sizes:
        return 10.0
    sizes.sort()
    return sizes[len(sizes) // 2]


def _fitz_is_heading(span: dict, body_size: float) -> bool:
    text = span.get("text","").strip()
    if not text or len(text) > MAX_HEADING_CHARS:
        return False
    size = span.get("size", body_size)
    bold = bool(span.get("flags", 0) & 16)
    larger = size >= body_size * HEADING_FONT_RATIO
    regex_match = bool(_HEADING_RE.match(text))
    return larger or (bold and len(text) < MAX_HEADING_CHARS) or regex_match


def _pypdf_extract(path: Path) -> ExtractedDocument:
    import pypdf

    flat: list[tuple[int, str, bool]] = []
    page_count = 0

    with open(path, "rb") as fh:
        reader = pypdf.PdfReader(fh)
        page_count = len(reader.pages)
        for page_num, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            for raw_line in text.splitlines():
                line = raw_line.strip()
                if not line:
                    continue
                is_hdg = (
                    len(line) < MAX_HEADING_CHARS
                    and bool(_HEADING_RE.match(line))
                )
                flat.append((page_num, line, is_hdg))

    sections = _group_into_sections(flat)
    title = _pick_title(sections, path.stem)
    raw = _sections_to_raw(sections)

    return ExtractedDocument(
        title=title,
        sections=sections,
        source_type="pdf",
        page_count=page_count,
        language=detect_language(raw),
        raw_text=raw,
    )


def _group_into_sections(
    flat: list[tuple[int, str, bool]],
) -> list[DocumentSection]:
    """
    Convert a flat (page_num, text, is_heading) sequence into DocumentSection objects.
    Consecutive heading lines are merged into a single heading string.
    """
    sections: list[DocumentSection] = []
    cur_heading: Optional[str] = None
    cur_level: int = 1
    cur_body: list[str] = []
    cur_p_start: Optional[int] = None
    cur_p_end:   Optional[int] = None

    def flush() -> None:
        body = _clean_pdf_text("\n".join(cur_body))
        if body or cur_heading:
            sections.append(DocumentSection(
                heading=cur_heading,
                content=body,
                page_start=cur_p_start,
                page_end=cur_p_end,
                level=cur_level,
            ))

    for page_num, text, is_heading in flat:
        if is_heading:
            if cur_body:
                # Content already accumulated → start a new section
                flush()
                cur_body = []
                cur_heading = text
                cur_level = 1
                cur_p_start = page_num
            elif cur_heading:
                # Two consecutive headings — merge them
                cur_heading = f"{cur_heading} — {text}"
            else:
                cur_heading = text
                cur_p_start = page_num
            cur_p_end = page_num
        else:
            if cur_p_start is None:
                cur_p_start = page_num
            cur_body.append(text)
            cur_p_end = page_num

    flush()

    if not sections:
        sections = [DocumentSection(heading=None, content="", page_start=1, page_end=1)]

    return sections


def _clean_pdf_text(text: str) -> str:
    text = re.sub(r"(\w)-\n(\w)", r"\1\2", text)   # re-join hyphenated line-breaks
    text = re.sub(r"\n{3,}", "\n\n", text)           # collapse triple+ newlines
    text = re.sub(r"^\s*\d{1,4}\s*$", "", text, flags=re.MULTILINE)  # lone page numbers
    text = "\n".join(line.rstrip() for line in text.splitlines())
    return text.strip()


# ── HTML extraction ───────────────────────────────────────────────────────────

def extract_html(html: str, url: str = "") -> ExtractedDocument:
    """
    Structure-aware HTML extraction using BeautifulSoup.
    h1-h4 tags become section boundaries; p/li/td become section content.
    Tables are converted to pipe-separated rows.
    """
    from bs4 import BeautifulSoup, Tag

    soup = BeautifulSoup(html, "lxml")

    # Strip boilerplate
    for tag in soup.find_all(list(_STRIP_TAGS)):
        tag.decompose()

    # Find the main content container
    content_el = None
    for tag_name, attrs in _CONTENT_SELECTORS:
        found = soup.find(tag_name, attrs) if attrs else soup.find(tag_name)
        if found:
            content_el = found
            break
    if content_el is None:
        content_el = soup

    # Page title
    title = ""
    h1 = content_el.find("h1")
    if h1:
        title = h1.get_text(" ", strip=True)
    if not title and soup.title:
        title = soup.title.get_text(" ", strip=True)

    # Walk elements and build sections
    sections: list[DocumentSection] = []
    cur_heading: Optional[str] = None
    cur_level: int = 1
    cur_parts: list[str] = []
    seen_ids: set[int] = set()

    def flush() -> None:
        body = "\n\n".join(p for p in cur_parts if p.strip())
        if body.strip() or cur_heading:
            sections.append(DocumentSection(
                heading=cur_heading,
                content=body.strip(),
                level=cur_level,
            ))

    for el in content_el.descendants:
        if not isinstance(el, Tag) or id(el) in seen_ids:
            continue
        tag = el.name.lower()

        if tag in _HEADING_TAGS:
            flush()
            cur_parts = []
            cur_heading = el.get_text(" ", strip=True) or None
            cur_level = int(tag[1])
            seen_ids.add(id(el))

        elif tag in _BLOCK_TAGS:
            seen_ids.add(id(el))
            text = el.get_text(" ", strip=True)
            if text:
                cur_parts.append(text)

        elif tag == "table":
            seen_ids.add(id(el))
            rows = []
            for row in el.find_all("tr"):
                cells = [td.get_text(" ", strip=True) for td in row.find_all(["td","th"])]
                if any(cells):
                    rows.append(" | ".join(c for c in cells if c))
            if rows:
                cur_parts.append("\n".join(rows))

    flush()

    if not sections:
        text = content_el.get_text(" ", strip=True)
        sections = [DocumentSection(heading=None, content=text)]

    raw = _sections_to_raw(sections)

    return ExtractedDocument(
        title=title or url.split("/")[-1],
        sections=sections,
        source_type="html",
        page_count=1,
        language=detect_language(raw),
        raw_text=raw,
    )


# ── Helpers ───────────────────────────────────────────────────────────────────

def _pick_title(sections: list[DocumentSection], fallback: str) -> str:
    for s in sections:
        if s.heading:
            return s.heading[:200]
    for s in sections:
        if s.content:
            return s.content.splitlines()[0][:200]
    return fallback


def _sections_to_raw(sections: list[DocumentSection]) -> str:
    parts = []
    for s in sections:
        if s.heading:
            parts.append(s.heading)
        if s.content:
            parts.append(s.content)
    return "\n\n".join(parts)
