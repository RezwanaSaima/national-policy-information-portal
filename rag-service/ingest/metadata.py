"""
Ministry registry and payload schema for the single-collection Qdrant architecture.

All ministry documents live in ONE collection (npip_policies).
Ministry identity is stored as filterable payload fields, not as separate collections.

Payload shape per vector point:
    text             str      chunk text content
    chunk_index      int      0-based position within the document
    total_chunks     int      total chunks from this document
    page             int|None PDF page number (1-based)
    document_id      str      stable identifier for the source document
    document_title   str      English title
    document_title_bn str|None Bangla title
    document_type    str      act | circular | policy | gazette | rule | order
    language         str      EN | BN | EN+BN
    date             str|None YYYY-MM-DD
    file_url         str|None public URL of the source PDF
    file_name        str      original filename
    ministry_id      str      short code used for filtering (e.g. "mof")
    ministry_name    str      full English name
    ministry_name_bn str      full Bangla name
    ministry_acronym str
    ingested_at      str      ISO-8601 UTC timestamp
"""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Optional


# ── Crawl configuration per ministry ──────────────────────────────────────────

@dataclass(frozen=True)
class CrawlConfig:
    """Defines how to crawl one ministry website."""
    seed_urls: tuple[str, ...]          # pages to start BFS from
    allowed_domains: tuple[str, ...]    # stay within these domains
    allowed_path_prefixes: tuple[str, ...]  # only follow links with these prefixes
    max_depth: int = 3                  # BFS depth limit


# Ministry crawl configs — seed URLs point to publications/circulars/acts sections
CRAWL_REGISTRY: dict[str, CrawlConfig] = {
    "mof": CrawlConfig(
        seed_urls=("https://mof.gov.bd/site/page/circulars",
                   "https://mof.portal.gov.bd/site/publication"),
        allowed_domains=("mof.gov.bd", "mof.portal.gov.bd"),
        allowed_path_prefixes=("/site/page", "/site/view", "/site/publication",
                               "/sites/default/files"),
        max_depth=3,
    ),
    "mle": CrawlConfig(
        seed_urls=("https://mole.gov.bd/site/view/circular",
                   "https://mole.gov.bd/site/view/publication",
                   "https://mole.gov.bd/site/view/law_policy"),
        allowed_domains=("mole.gov.bd", "mole.portal.gov.bd"),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "moef": CrawlConfig(
        seed_urls=("https://moef.gov.bd/site/view/publication",
                   "https://moef.portal.gov.bd/site/page/policies"),
        allowed_domains=("moef.gov.bd", "moef.portal.gov.bd"),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "moe": CrawlConfig(
        seed_urls=("https://moedu.gov.bd/site/view/circular",
                   "https://moedu.gov.bd/site/view/publication"),
        allowed_domains=("moedu.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "mohfw": CrawlConfig(
        seed_urls=("https://mohfw.gov.bd/site/view/circular",
                   "https://mohfw.gov.bd/site/view/publication"),
        allowed_domains=("mohfw.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "moa": CrawlConfig(
        seed_urls=("https://moa.gov.bd/site/view/circular",
                   "https://moa.gov.bd/site/view/policies"),
        allowed_domains=("moa.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "molaw": CrawlConfig(
        seed_urls=("https://minlaw.gov.bd/site/view/circular",
                   "https://minlaw.gov.bd/site/view/publication"),
        allowed_domains=("minlaw.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "mopa": CrawlConfig(
        seed_urls=("https://mopa.gov.bd/site/view/circular",
                   "https://mopa.gov.bd/site/view/publication"),
        allowed_domains=("mopa.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "modmr": CrawlConfig(
        seed_urls=("https://modmr.gov.bd/site/view/circular",
                   "https://modmr.portal.gov.bd/site/publication"),
        allowed_domains=("modmr.gov.bd", "modmr.portal.gov.bd"),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
    "mocom": CrawlConfig(
        seed_urls=("https://mincom.gov.bd/site/view/circular",
                   "https://mincom.gov.bd/site/view/publication"),
        allowed_domains=("mincom.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
}


@dataclass(frozen=True)
class MinistryInfo:
    id: str
    name: str
    name_bn: str
    acronym: str
    website: Optional[str] = None


# ── Bangladesh ministry registry ──────────────────────────────────────────────
# Single source of truth.  Add new ministries here; they are automatically
# available for ingestion metadata and for payload-filter queries.

MINISTRY_REGISTRY: dict[str, MinistryInfo] = {m.id: m for m in [
    # ── Core governance ───────────────────────────────────────────────────────
    MinistryInfo("mof",       "Ministry of Finance",
                              "অর্থ মন্ত্রণালয়",                                         "MoF",      "https://mof.gov.bd"),
    MinistryInfo("moha",      "Ministry of Home Affairs",
                              "স্বরাষ্ট্র মন্ত্রণালয়",                                   "MoHA",     "https://mha.gov.bd"),
    MinistryInfo("mofa",      "Ministry of Foreign Affairs",
                              "পররাষ্ট্র মন্ত্রণালয়",                                    "MoFA",     "https://mofa.gov.bd"),
    MinistryInfo("mod",       "Ministry of Defence",
                              "প্রতিরক্ষা মন্ত্রণালয়",                                   "MoD",      "https://mod.gov.bd"),
    MinistryInfo("molaw",     "Ministry of Law, Justice and Parliamentary Affairs",
                              "আইন, বিচার ও সংসদ বিষয়ক মন্ত্রণালয়",                   "MoLJPA",   "https://minlaw.gov.bd"),
    MinistryInfo("mopa",      "Ministry of Public Administration",
                              "জনপ্রশাসন মন্ত্রণালয়",                                    "MoPA",     "https://mopa.gov.bd"),
    MinistryInfo("moplanning","Ministry of Planning",
                              "পরিকল্পনা মন্ত্রণালয়",                                    "MoP",      "https://plancomm.gov.bd"),
    MinistryInfo("molwa",     "Ministry of Liberation War Affairs",
                              "মুক্তিযুদ্ধ বিষয়ক মন্ত্রণালয়",                          "MoLWA",    "https://molwa.gov.bd"),

    # ── Education & social ────────────────────────────────────────────────────
    MinistryInfo("moe",       "Ministry of Education",
                              "শিক্ষা মন্ত্রণালয়",                                       "MoE",      "https://moedu.gov.bd"),
    MinistryInfo("mopme",     "Ministry of Primary and Mass Education",
                              "প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়",                         "MoPME",    "https://mopme.gov.bd"),
    MinistryInfo("mohfw",     "Ministry of Health and Family Welfare",
                              "স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়",                   "MoHFW",    "https://mohfw.gov.bd"),
    MinistryInfo("mosw",      "Ministry of Social Welfare",
                              "সমাজকল্যাণ মন্ত্রণালয়",                                   "MoSW",     "https://msw.gov.bd"),
    MinistryInfo("mowca",     "Ministry of Women and Children Affairs",
                              "মহিলা ও শিশু বিষয়ক মন্ত্রণালয়",                         "MoWCA",    "https://mowca.gov.bd"),
    MinistryInfo("moys",      "Ministry of Youth and Sports",
                              "যুব ও ক্রীড়া মন্ত্রণালয়",                                "MoYS",     "https://mysc.gov.bd"),
    MinistryInfo("moca",      "Ministry of Cultural Affairs",
                              "সংস্কৃতি বিষয়ক মন্ত্রণালয়",                              "MoCA",     "https://moca.gov.bd"),
    MinistryInfo("morfl",     "Ministry of Religious Affairs",
                              "ধর্ম বিষয়ক মন্ত্রণালয়",                                   "MoRA",     "https://mora.gov.bd"),

    # ── Economy & trade ───────────────────────────────────────────────────────
    MinistryInfo("mocom",     "Ministry of Commerce",
                              "বাণিজ্য মন্ত্রণালয়",                                      "MoCom",    "https://mincom.gov.bd"),
    MinistryInfo("moind",     "Ministry of Industries",
                              "শিল্প মন্ত্রণালয়",                                        "MoInd",    "https://moind.gov.bd"),
    MinistryInfo("motj",      "Ministry of Textiles and Jute",
                              "বস্ত্র ও পাট মন্ত্রণালয়",                                 "MoTJ",     "https://motj.gov.bd"),
    MinistryInfo("mle",       "Ministry of Labour and Employment",
                              "শ্রম ও কর্মসংস্থান মন্ত্রণালয়",                           "MLE",      "https://mole.gov.bd"),
    MinistryInfo("moewoe",    "Ministry of Expatriates' Welfare and Overseas Employment",
                              "প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়",       "MoEWOE",   "https://probashi.gov.bd"),

    # ── Agriculture & natural resources ──────────────────────────────────────
    MinistryInfo("moa",       "Ministry of Agriculture",
                              "কৃষি মন্ত্রণালয়",                                         "MoA",      "https://moa.gov.bd"),
    MinistryInfo("mofl",      "Ministry of Fisheries and Livestock",
                              "মৎস্য ও প্রাণিসম্পদ মন্ত্রণালয়",                         "MoFL",     "https://mofl.gov.bd"),
    MinistryInfo("mofood",    "Ministry of Food",
                              "খাদ্য মন্ত্রণালয়",                                        "MoFood",   "https://mofood.gov.bd"),
    MinistryInfo("mowr",      "Ministry of Water Resources",
                              "পানি সম্পদ মন্ত্রণালয়",                                   "MoWR",     "https://mowr.gov.bd"),
    MinistryInfo("mola",      "Ministry of Land",
                              "ভূমি মন্ত্রণালয়",                                         "MoL",      "https://minland.gov.bd"),
    MinistryInfo("moef",      "Ministry of Environment, Forest and Climate Change",
                              "পরিবেশ, বন ও জলবায়ু পরিবর্তন মন্ত্রণালয়",               "MoEFCC",   "https://moef.gov.bd"),

    # ── Infrastructure & energy ───────────────────────────────────────────────
    MinistryInfo("mopemr",    "Ministry of Power, Energy and Mineral Resources",
                              "বিদ্যুৎ, জ্বালানি ও খনিজ সম্পদ মন্ত্রণালয়",             "MoPEMR",   "https://powerdivision.gov.bd"),
    MinistryInfo("mortb",     "Ministry of Road Transport and Bridges",
                              "সড়ক পরিবহন ও সেতু মন্ত্রণালয়",                           "MoRTB",    "https://moritb.gov.bd"),
    MinistryInfo("morailways","Ministry of Railways",
                              "রেলপথ মন্ত্রণালয়",                                        "MoRailways","https://railway.gov.bd"),
    MinistryInfo("mos",       "Ministry of Shipping",
                              "নৌপরিবহন মন্ত্রণালয়",                                    "MoS",      "https://moship.gov.bd"),
    MinistryInfo("mocat",     "Ministry of Civil Aviation and Tourism",
                              "বেসামরিক বিমান পরিবহন ও পর্যটন মন্ত্রণালয়",             "MoCAT",    "https://mocat.gov.bd"),
    MinistryInfo("mohpw",     "Ministry of Housing and Public Works",
                              "গৃহায়ন ও গণপূর্ত মন্ত্রণালয়",                            "MoHPW",    "https://mohpw.gov.bd"),

    # ── Digital & science ─────────────────────────────────────────────────────
    MinistryInfo("moict",     "Ministry of Posts, Telecommunications and IT",
                              "ডাক, টেলিযোগাযোগ ও তথ্যপ্রযুক্তি মন্ত্রণালয়",           "MoICT",    "https://moptcit.gov.bd"),
    MinistryInfo("moscitech", "Ministry of Science and Technology",
                              "বিজ্ঞান ও প্রযুক্তি মন্ত্রণালয়",                         "MoST",     "https://most.gov.bd"),
    MinistryInfo("moi",       "Ministry of Information and Broadcasting",
                              "তথ্য ও সম্প্রচার মন্ত্রণালয়",                             "MoI",      "https://moi.gov.bd"),

    # ── Local & regional ──────────────────────────────────────────────────────
    MinistryInfo("molgrdc",   "Ministry of Local Government, Rural Development and Co-operatives",
                              "স্থানীয় সরকার, পল্লী উন্নয়ন ও সমবায় মন্ত্রণালয়",       "MoLGRDC",  "https://lgd.gov.bd"),
    MinistryInfo("modmr",     "Ministry of Disaster Management and Relief",
                              "দুর্যোগ ব্যবস্থাপনা ও ত্রাণ মন্ত্রণালয়",                "MoDMR",    "https://modmr.gov.bd"),
    MinistryInfo("mochta",    "Ministry of Chittagong Hill Tracts Affairs",
                              "পার্বত্য চট্টগ্রাম বিষয়ক মন্ত্রণালয়",                    "MoCHTA",   "https://mochta.gov.bd"),

    # ── General / user-uploaded documents ────────────────────────────────────
    MinistryInfo("general",   "General",
                              "সাধারণ",                                                     "General",  None),
]}

VALID_DOC_TYPES = {"act", "circular", "policy", "gazette", "rule", "order"}
VALID_LANGUAGES = {"EN", "BN", "EN+BN"}


# ── Per-document ingestion descriptor ─────────────────────────────────────────

@dataclass
class DocumentIngestionMeta:
    """Everything the ingestion pipeline needs to know about one document."""
    file_path: str                          # absolute or relative path to PDF
    ministry_id: str                        # must exist in MINISTRY_REGISTRY
    doc_type: str                           # act | circular | policy | gazette | rule | order
    title: str                              # English title
    title_bn: Optional[str] = None          # Bangla title
    date: Optional[str] = None              # YYYY-MM-DD
    language: str = "EN"                    # EN | BN | EN+BN
    document_id: Optional[str] = None       # auto-generated if omitted
    file_url: Optional[str] = None          # public URL of source PDF

    def __post_init__(self) -> None:
        if self.ministry_id not in MINISTRY_REGISTRY:
            valid = ", ".join(sorted(MINISTRY_REGISTRY))
            raise ValueError(f"Unknown ministry_id '{self.ministry_id}'. Valid: {valid}")
        if self.doc_type not in VALID_DOC_TYPES:
            raise ValueError(f"Unknown doc_type '{self.doc_type}'. Valid: {VALID_DOC_TYPES}")
        if self.language not in VALID_LANGUAGES:
            raise ValueError(f"Unknown language '{self.language}'. Valid: {VALID_LANGUAGES}")
        if self.document_id is None:
            import hashlib, os
            seed = f"{self.ministry_id}:{self.title}:{self.date or ''}"
            self.document_id = hashlib.sha1(seed.encode()).hexdigest()[:16]

    @property
    def ministry(self) -> MinistryInfo:
        return MINISTRY_REGISTRY[self.ministry_id]

    @property
    def file_name(self) -> str:
        import os
        return os.path.basename(self.file_path)


# ── Qdrant point payload ───────────────────────────────────────────────────────

@dataclass
class ChunkPayload:
    """One vector point in Qdrant — chunk text + full denormalized metadata."""
    # Content
    text: str
    chunk_index: int
    total_chunks: int
    page: Optional[int]
    section: Optional[str]          # section heading; mandatory for citations

    # Document
    document_id: str
    document_title: str
    document_title_bn: Optional[str]
    document_type: str
    language: str
    date: Optional[str]
    file_url: Optional[str]
    file_name: str

    # Ministry (denormalized so every point is self-contained for filtering)
    ministry_id: str
    ministry_name: str
    ministry_name_bn: str
    ministry_acronym: str

    # System
    ingested_at: str
    chunk_id: str = ""              # "{document_id}_{chunk_index:05d}" — stable + deterministic

    def as_payload(self) -> dict:
        """Return a dict suitable for Qdrant point payload (None values excluded)."""
        return {k: v for k, v in asdict(self).items() if v is not None}
