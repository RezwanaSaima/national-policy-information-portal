"""
Agentic RAG pipeline — 10 nodes.

Request flow:
  detect_language → analyze_query → identify_ministry → rewrite_query
  → retrieve_documents → evaluate_relevance → validate_evidence
  → [conditional] generate_answer → validate_citations → format_response
                 ↘ (insufficient evidence)             ↗ format_response

LLM calls: 1 per request (generate_answer only).
analyze_query uses heuristics only — no LLM call — for fast response.
"""
from __future__ import annotations

import asyncio
import json
import logging
import re
import unicodedata
from typing import Any

from langchain_core.messages import HumanMessage, SystemMessage

from app.core.config import settings
from app.llm.factory import get_llm_provider
from ingest.metadata import MINISTRY_REGISTRY

# All valid ministry IDs — superset of keyword-pattern IDs; used to validate LLM output
_ALL_VALID_MINISTRY_IDS = frozenset(MINISTRY_REGISTRY.keys())
from app.rag.prompts import (
    INSUFFICIENT_EVIDENCE_BN,
    INSUFFICIENT_EVIDENCE_EN,
    SYSTEM_BN,
    SYSTEM_EN,
    generation_prompt,
)
from app.rag.state import RAGState
from app.retrieval.reranker import get_reranker
from app.retrieval.vector_store import hybrid_search

logger = logging.getLogger(__name__)

# ── Text sanitization ─────────────────────────────────────────────────────────
_CTRL_RE  = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\x80-\x9f]")
_BN_RE    = re.compile(r"[ঀ-৿]")
_CITE_RE  = re.compile(r"\[(\d+)\]")
_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.MULTILINE)


def _sanitize(text: str) -> str:
    text = _CTRL_RE.sub("", text)
    text = unicodedata.normalize("NFC", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


# ── Ministry keyword patterns ─────────────────────────────────────────────────
# Used by identify_ministry to validate / override LLM suggestions.
_MINISTRY_RE: dict[str, re.Pattern] = {
    "mle":    re.compile(r"\b(labour|labor|employment|wage|worker|union|factory|garment|rmg|শ্রম|কর্মসংস্থান|মজুরি|শ্রমিক)\b", re.I),
    "moe":    re.compile(r"\b(education|school|university|curriculum|teacher|scholarship|student|শিক্ষা|বিশ্ববিদ্যালয়|বৃত্তি|শিক্ষার্থী)\b", re.I),
    "moef":   re.compile(r"\b(environment|environmental|forest|climate|pollution|clearance|eia|পরিবেশ|বন|জলবায়ু|দূষণ)\b", re.I),
    "moa":    re.compile(r"\b(agriculture|agricultural|crop|fertilizer|irrigation|farmer|rice|paddy|কৃষি|ফসল|সার|সেচ|কৃষক)\b", re.I),
    "mohfw":  re.compile(r"\b(health|hospital|medicine|pharmaceutical|patient|doctor|vaccine|drug|স্বাস্থ্য|হাসপাতাল|ওষুধ|চিকিৎসা|টিকা)\b", re.I),
    "mof":    re.compile(r"\b(finance|budget|tax|revenue|fiscal|banking|vat|customs|income tax|অর্থ|বাজেট|কর|রাজস্ব|ব্যাংক)\b", re.I),
    "moict":  re.compile(r"\b(digital|cyber|ict|internet|cybersecurity|telecom|information technology|ডিজিটাল|সাইবার|তথ্যপ্রযুক্তি)\b", re.I),
    "mopa":   re.compile(r"\b(right to information|rti|cabinet|information commission|public administration|তথ্য অধিকার|তথ্য কমিশন|জনপ্রশাসন)\b", re.I),
    "molaw":  re.compile(r"\b(law|justice|judiciary|legal|court|litigation|আইন|বিচার|আদালত)\b", re.I),
    "modmr":  re.compile(r"\b(disaster|flood|cyclone|relief|emergency|দুর্যোগ|বন্যা|ঘূর্ণিঝড়|ত্রাণ)\b", re.I),
}
_VALID_MINISTRY_IDS = frozenset(_MINISTRY_RE)


# ── Node 1: detect_language ───────────────────────────────────────────────────

async def detect_language(state: RAGState) -> dict[str, Any]:
    """
    Heuristic Bengali detection by counting codepoints in the Bengali Unicode
    block (U+0980–U+09FF).  No LLM call — runs in microseconds.
    """
    query = state["query"].replace(" ", "")
    if not query:
        return {"detected_language": state.get("language", "en")}

    bn_ratio = len(_BN_RE.findall(query)) / len(query)

    if bn_ratio > 0.25:
        detected = "bn"
    elif bn_ratio > 0.06:
        detected = "mixed"
    else:
        detected = "en"

    logger.debug("Language detection: %.1f%% Bengali → %s", bn_ratio * 100, detected)
    return {"detected_language": detected}


# ── Node 2: analyze_query ─────────────────────────────────────────────────────

async def analyze_query(state: RAGState) -> dict[str, Any]:
    """
    Heuristic-only query analysis — no LLM call, runs in microseconds.
    Ministry detection and query reformulation happen here via keyword patterns.
    This eliminates the first DeepSeek call, cutting latency by 10-30s.
    """
    query = _sanitize(state["query"])

    # Detect topics from keyword matches
    topics: list[str] = []
    matched_ministry: str | None = None
    best_hits = 0
    for mid, pat in _MINISTRY_RE.items():
        hits = len(pat.findall(query))
        if hits > best_hits:
            best_hits = hits
            matched_ministry = mid
        if hits:
            topics.append(mid)

    # Reformulate short queries to improve retrieval
    reformulated = query
    if (
        len(query.split()) <= 3
        and "bangladesh" not in query.lower()
        and "বাংলাদেশ" not in query
    ):
        reformulated = f"{query} Bangladesh government policy"

    return {
        "query_intent":        "general",
        "query_topics":        topics[:5],
        "identified_ministry": matched_ministry if best_hits >= 1 else None,
        "ministry_confidence": min(0.70 + best_hits * 0.05, 0.95) if matched_ministry else 0.0,
        "reformulated_query":  reformulated,
    }


# ── Node 3: identify_ministry ─────────────────────────────────────────────────

async def identify_ministry(state: RAGState) -> dict[str, Any]:
    """
    Validates and optionally overrides the LLM-suggested ministry.

    Priority order:
      1. Explicit ministry filter from the request (user intent is authoritative)
      2. Keyword pattern match against the original query
      3. LLM suggestion if confidence ≥ 0.55
      4. None → search across all ministries
    """
    filt = state.get("filters") or {}

    # 1. Explicit user-supplied filter wins unconditionally
    explicit = filt.get("ministryId") or filt.get("ministry_id")
    if explicit and explicit in _ALL_VALID_MINISTRY_IDS:
        return {"identified_ministry": explicit, "ministry_confidence": 1.0}

    query = state["query"]

    # 2. Keyword match — pick the ministry with the most keyword hits
    scores: dict[str, int] = {}
    for mid, pat in _MINISTRY_RE.items():
        n = len(pat.findall(query))
        if n:
            scores[mid] = n

    if scores:
        best   = max(scores, key=lambda k: scores[k])
        conf   = min(0.70 + scores[best] * 0.05, 0.95)
        logger.debug("Ministry keyword match: %s (hits=%d)", best, scores[best])
        return {"identified_ministry": best, "ministry_confidence": conf}

    # 3. Keep LLM suggestion if it's confident enough
    if state.get("identified_ministry") and (state.get("ministry_confidence") or 0.0) >= 0.55:
        return {}  # no-op — keep existing state values

    # 4. Unclear query → search all ministries
    return {"identified_ministry": None, "ministry_confidence": 0.0}


# ── Node 4: rewrite_query ─────────────────────────────────────────────────────

async def rewrite_query(state: RAGState) -> dict[str, Any]:
    """
    Light post-processing of the LLM-generated reformulated query.
    No LLM call — ensures the reformulated query is clean and non-empty.
    Adds Bangladesh context for very short queries to improve cross-lingual retrieval.
    """
    reformulated = _sanitize(state.get("reformulated_query") or "")
    original     = _sanitize(state["query"])

    if not reformulated or len(reformulated) < 4:
        reformulated = original

    if (
        len(reformulated.split()) <= 3
        and "bangladesh" not in reformulated.lower()
        and "বাংলাদেশ" not in reformulated
    ):
        reformulated = f"{reformulated} Bangladesh government policy"

    return {"reformulated_query": reformulated}


# ── Node 5: retrieve_documents ────────────────────────────────────────────────

async def retrieve_documents(state: RAGState) -> dict[str, Any]:
    """
    Hybrid dense+sparse retrieval from Qdrant using the reformulated query.
    Applies ministry filter if one was identified.  Over-retrieves (2× limit)
    to give the cross-encoder enough candidates for second-stage reranking.
    """
    query   = state.get("reformulated_query") or _sanitize(state["query"])
    limit   = state.get("limit", 6)
    filters = dict(state.get("filters") or {})

    # Normalize ministry filter key to snake_case (matches Qdrant payload field name)
    ministry_filter = (
        state.get("identified_ministry")
        or filters.pop("ministryId", None)
        or filters.pop("ministry_id", None)
    )
    if ministry_filter:
        filters["ministry_id"] = ministry_filter

    docs = await hybrid_search(query=query, k=limit * 2, filters=filters)
    logger.info(
        "Retrieved %d docs — query: %r, ministry: %s",
        len(docs), query[:70], ministry_filter or "any",
    )
    return {"retrieved_docs": docs}


# ── Node 6: evaluate_relevance ────────────────────────────────────────────────

async def evaluate_relevance(state: RAGState) -> dict[str, Any]:
    """
    Cross-encoder reranking: reads each (query, document) pair jointly with
    BAAI/bge-reranker-v2-m3 to produce calibrated relevance scores.

    Classifies overall retrieval quality:
      sufficient   — ≥ 2 docs with reranker score ≥ 0.45
      partial      — at least 1 doc above min threshold, fewer than 2 strong ones
      insufficient — no docs above the minimum threshold
    """
    docs = state.get("retrieved_docs") or []
    if not docs:
        return {"relevant_docs": [], "relevance_evaluation": "insufficient"}

    reranker = get_reranker()
    query    = state.get("reformulated_query") or state["query"]
    limit    = state.get("limit", 6)

    reranked = await reranker.rerank(
        query=_sanitize(query),
        docs_with_scores=docs,
        top_k=limit,
        min_score=settings.RERANKER_MIN_SCORE,
    )

    if not reranked:
        return {"relevant_docs": [], "relevance_evaluation": "insufficient"}

    STRONG = 0.45
    strong = sum(1 for _, s in reranked if float(s) >= STRONG)

    if strong >= 2:
        evaluation = "sufficient"
    elif reranked:
        evaluation = "partial"
    else:
        evaluation = "insufficient"

    logger.info(
        "Relevance: %s — %d strong / %d total docs",
        evaluation, strong, len(reranked),
    )
    return {"relevant_docs": reranked, "relevance_evaluation": evaluation}


# ── Node 7: validate_evidence ─────────────────────────────────────────────────

async def validate_evidence(state: RAGState) -> dict[str, Any]:
    """
    Decides whether retrieved evidence is sufficient to generate a reliable
    answer.  Sets evidence_status which gates the conditional routing:

      insufficient — no relevant docs OR top score below RAG_MIN_EVIDENCE_SCORE
      partial      — some docs, but quality is limited
      supported    — strong evidence (score ≥ 0.45, ≥ 2 docs)
    """
    docs = state.get("relevant_docs") or []
    if not docs:
        return {"evidence_status": "insufficient"}

    top_score = max(float(s) for _, s in docs)
    if top_score < settings.RAG_MIN_EVIDENCE_SCORE:
        logger.info("Evidence gate: top score %.4f < threshold — insufficient", top_score)
        return {"evidence_status": "insufficient"}

    if len(docs) < 2 or top_score < 0.45:
        return {"evidence_status": "partial"}

    return {"evidence_status": "supported"}


# ── Conditional router (used by graph.py) ─────────────────────────────────────

def should_generate(state: RAGState) -> str:
    """Route to answer generation only when evidence is not insufficient."""
    return (
        "generate_answer"
        if state.get("evidence_status") != "insufficient"
        else "format_response"
    )


# ── Node 8: generate_answer ───────────────────────────────────────────────────

async def generate_answer(state: RAGState) -> dict[str, Any]:
    """
    Generates a grounded, cited answer using the validated evidence chunks.

    Asks the LLM for a structured JSON response so key_points and follow_ups
    can be extracted cleanly.  Falls back gracefully if JSON parsing fails.

    The LLM's internal chain-of-thought is NOT exposed — only the structured
    output fields (answer, key_points, follow_ups) pass forward.
    """
    docs     = state.get("relevant_docs") or []
    language = state.get("detected_language") or state.get("language", "en")
    is_bn    = language in ("bn", "mixed") and state.get("language") != "en"
    fallback = INSUFFICIENT_EVIDENCE_BN if is_bn else INSUFFICIENT_EVIDENCE_EN

    if not docs:
        return {"answer": fallback, "key_points": [], "follow_ups": [], "sources": []}

    # ── Build numbered context + source list ──────────────────────────────────
    context_parts: list[str] = []
    sources: list[dict[str, Any]] = []

    for idx, (doc, score) in enumerate(docs, start=1):
        meta     = doc.metadata
        title    = meta.get("document_title") or f"Document {idx}"
        ministry = meta.get("ministry_name", "")
        date     = meta.get("date", "")
        doc_type = meta.get("document_type", "")

        parts = [f"[{idx}] {title}"]
        section = meta.get("section")
        if section:  parts.append(f"Section: {section}")
        if ministry: parts.append(f"Ministry: {ministry}")
        if date:     parts.append(f"Date: {date}")
        if doc_type: parts.append(f"Type: {doc_type}")

        context_parts.append(" | ".join(parts) + f"\n\n{doc.page_content}")
        ministry_id  = meta.get("ministry_id")
        ministry_obj = MINISTRY_REGISTRY.get(ministry_id) if ministry_id else None
        sources.append({
            "id":          meta.get("document_id", f"doc-{idx}"),
            "title":       title,
            "titleBn":     meta.get("document_title_bn"),
            "excerpt":     doc.page_content[:400],
            "section":     meta.get("section"),
            "page":        meta.get("page"),
            "chunkIndex":  meta.get("chunk_index", 0),
            "relevance":   round(float(score), 4),
            "ministry":    ministry,
            "ministryId":  ministry_id,
            "type":        doc_type,
            "date":        date,
            "fileUrl":     meta.get("file_url"),
            "ministryUrl": ministry_obj.website if ministry_obj else None,
        })

    context = "\n\n---\n\n".join(context_parts)

    # ── LLM provider not configured ───────────────────────────────────────────
    llm = get_llm_provider()
    if llm is None:
        logger.warning("LLM provider unavailable — returning sources without answer.")
        placeholder = (
            "GROQ_API_KEY সেট করা নেই। উৎস নথিগুলি নিচে দেওয়া হলো।"
            if is_bn
            else "LLM provider is not configured. Source documents are listed below."
        )
        return {"answer": placeholder, "key_points": [], "follow_ups": [], "sources": sources}

    # ── Generate via LLM abstraction ──────────────────────────────────────────
    system = SYSTEM_BN if is_bn else SYSTEM_EN
    human  = generation_prompt(state["query"], context, is_bn)

    try:
        resp = await asyncio.wait_for(
            llm.invoke([SystemMessage(content=system), HumanMessage(content=human)]),
            timeout=25.0,
        )
        result = _parse_generation(resp.content.strip(), fallback)
    except asyncio.TimeoutError:
        logger.error("LLM generation timed out after 25s")
        result = {"answer": fallback, "key_points": [], "follow_ups": []}
    except Exception as exc:
        logger.error("LLM generation failed: %s", exc)
        result = {"answer": fallback, "key_points": [], "follow_ups": []}

    # Suppress sources when the LLM itself returned the fallback phrase
    is_fallback_answer = result["answer"].strip() in (
        INSUFFICIENT_EVIDENCE_EN, INSUFFICIENT_EVIDENCE_BN
    )
    return {
        "answer":     result["answer"],
        "key_points": result["key_points"],
        "follow_ups": result["follow_ups"],
        "sources":    [] if is_fallback_answer else sources,
    }


def _fix_json_newlines(text: str) -> str:
    """Escape literal newlines inside JSON string values so json.loads can parse them."""
    result: list[str] = []
    in_string = False
    escaped = False
    for ch in text:
        if escaped:
            result.append(ch)
            escaped = False
        elif ch == "\\" and in_string:
            result.append(ch)
            escaped = True
        elif ch == '"':
            in_string = not in_string
            result.append(ch)
        elif ch == "\n" and in_string:
            result.append("\\n")
        else:
            result.append(ch)
    return "".join(result)


def _extract_fields(text: str, fallback: str) -> dict[str, Any] | None:
    """
    Regex-based fallback extractor for when the LLM produces structurally
    broken JSON.  Handles both quoted and unquoted answer values (the Groq
    Llama model sometimes omits the opening quote on long string values).
    """
    # Strategy A: properly quoted value  →  "answer": "..."
    answer_m = re.search(
        r'"answer"\s*:\s*"(.*?)(?="key_points"|"follow_ups"|\}\s*$)',
        text, re.DOTALL,
    )
    if answer_m:
        answer = answer_m.group(1).rstrip('", \n\r').replace("\\n", "\n")
    else:
        # Strategy B: unquoted value  →  "answer": The text here...
        answer_m = re.search(
            r'"answer"\s*:\s*(?!")(.*?)(?=\s*"key_points"|\s*"follow_ups"|\s*\}\s*$)',
            text, re.DOTALL,
        )
        if not answer_m:
            return None
        answer = answer_m.group(1).strip().rstrip('",')

    if not answer:
        return None

    key_points: list[str] = re.findall(r'"([^"]{10,})"(?=\s*[,\]])',
                                       text[answer_m.end():])[:5]

    follow_m = re.search(r'"follow_ups"\s*:\s*\[(.*?)\]', text, re.DOTALL)
    follow_ups: list[str] = []
    if follow_m:
        follow_ups = re.findall(r'"([^"]{10,})"', follow_m.group(1))[:4]

    return {
        "answer":     answer.strip() or fallback,
        "key_points": key_points,
        "follow_ups": follow_ups,
    }


def _parse_generation(raw: str, fallback: str) -> dict[str, Any]:
    """
    Parse the LLM's structured JSON response.
    Tries standard parse, then newline-escape repair, then regex extraction.
    Falls back to treating the full response as a plain-text answer.
    """
    cleaned = _FENCE_RE.sub("", raw).strip()

    # Strategy 1 + 2: proper JSON parse (with and without newline repair)
    for candidate in (cleaned, _fix_json_newlines(cleaned)):
        try:
            data = json.loads(candidate)
            if isinstance(data, dict) and "answer" in data:
                return {
                    "answer":     str(data.get("answer") or fallback).strip(),
                    "key_points": [str(p) for p in (data.get("key_points") or []) if p][:5],
                    "follow_ups": [str(q) for q in (data.get("follow_ups") or []) if q][:4],
                }
        except (json.JSONDecodeError, ValueError):
            pass

    # Strategy 3: regex fallback for structurally broken JSON
    extracted = _extract_fields(cleaned, fallback)
    if extracted and extracted["answer"] not in (fallback, ""):
        logger.debug("Generation used regex extraction fallback")
        return extracted

    logger.debug("Generation JSON parse failed — using raw text as answer")
    return {"answer": raw, "key_points": [], "follow_ups": []}


# ── Node 9: validate_citations ────────────────────────────────────────────────

async def validate_citations(state: RAGState) -> dict[str, Any]:
    """
    Verifies that all [N] citation markers in the answer refer to valid source
    indices.  Logs a warning for out-of-range references.  Does not rewrite
    the answer — only records the validated count.
    """
    answer  = state.get("answer") or ""
    n       = len(state.get("sources") or [])
    indices = {int(m) for m in _CITE_RE.findall(answer)}
    valid   = sum(1 for i in indices if 1 <= i <= n)

    oob = {i for i in indices if i < 1 or i > n}
    if oob:
        logger.warning("Answer has %d out-of-range citation(s): %s (max=%d)", len(oob), sorted(oob), n)

    return {"validated_citation_count": valid}


# ── Node 10: format_response ──────────────────────────────────────────────────

async def format_response(state: RAGState) -> dict[str, Any]:
    """
    Final response assembly.

    Insufficient-evidence path: sets the exact fallback phrase, clears
    sources, and adds alternative query suggestions as follow_ups.
    Supported/partial path: passes through the generated answer fields.

    No hallucination escapes through this node.
    """
    evidence_status = state.get("evidence_status", "insufficient")
    language        = state.get("detected_language") or state.get("language", "en")
    is_bn           = language in ("bn", "mixed") and state.get("language") != "en"

    if evidence_status == "insufficient":
        fallback   = INSUFFICIENT_EVIDENCE_BN if is_bn else INSUFFICIENT_EVIDENCE_EN
        follow_ups = _suggest_alternatives(state, is_bn)
        return {
            "answer":          state.get("answer") or fallback,
            "key_points":      [],
            "follow_ups":      follow_ups,
            "sources":         [],
            "evidence_status": "insufficient",
        }

    return {
        "answer":          state.get("answer", ""),
        "key_points":      state.get("key_points", []),
        "follow_ups":      state.get("follow_ups", []),
        "sources":         state.get("sources", []),
        "evidence_status": evidence_status,
    }


def _suggest_alternatives(state: RAGState, is_bn: bool) -> list[str]:
    topics   = state.get("query_topics") or []
    ministry = state.get("identified_ministry")

    if is_bn:
        suggestions = [
            "সংশ্লিষ্ট নীতি ক্ষেত্রে ব্যাপকভাবে অনুসন্ধান করুন",
            "ভিন্ন কীওয়ার্ড বা সহজ ভাষায় অনুসন্ধান করুন",
        ]
        if topics:
            suggestions.append(f"এই বিষয়ে খুঁজুন: {', '.join(topics[:2])}")
    else:
        suggestions = [
            "Try broadening your search to related policy areas",
            "Search using different keywords or simpler terms",
        ]
        if ministry:
            suggestions.append("Browse all documents from this ministry")
        if topics:
            suggestions.append(f"Search specifically for: {', '.join(topics[:2])}")

    return suggestions[:3]
