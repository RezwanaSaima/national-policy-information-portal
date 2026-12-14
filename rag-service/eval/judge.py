"""
LLM-as-Judge for NPIP RAG evaluation.

Uses Groq (llama-3.1-70b-versatile) to evaluate each answer on four dimensions:

  groundedness         — does the answer cite ONLY facts from the retrieved context?
  citation_correctness — do citation numbers [N] point to the right documents?
  citation_completeness — does every factual claim carry a citation?
  answer_relevance     — does the answer actually address the question?

Each dimension is scored 0–4, then normalized to 0.0–1.0.
All four scores are produced in a single Groq call per question.
"""
from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq

logger = logging.getLogger(__name__)

_MAX_SCORE = 4


@dataclass
class JudgeScores:
    groundedness:          float    # 0.0 – 1.0
    citation_correctness:  float
    citation_completeness: float
    answer_relevance:      float
    rationale: dict[str, str]      # per-dimension one-sentence explanations
    raw_response: str              # full LLM output (for debugging)


_SYSTEM_PROMPT = """\
You are a strict evaluator of a Retrieval-Augmented Generation (RAG) system \
built for Bangladesh government policy documents.

You will be given:
  1. A user question
  2. Retrieved context documents (numbered [1], [2], …)
  3. The system's generated answer

Score the answer on FOUR dimensions, each 0–4:

GROUNDEDNESS (G)
  4 – Every claim is directly supported by the provided context
  3 – Most claims supported; at most one minor unsupported inference
  2 – About half the claims lack context support
  1 – Mostly unsupported; contradicts or ignores context
  0 – Completely hallucinated / no relation to context

CITATION_CORRECTNESS (CC)
  4 – Every citation [N] refers to a document that supports the cited claim
  3 – One citation is misattributed or slightly off
  2 – Several citations are wrong or mismatched
  1 – Citations are present but mostly wrong
  0 – No citations, or citations are systematically wrong

CITATION_COMPLETENESS (CP)
  4 – Every factual claim has at least one inline citation
  3 – Most claims cited; at most one or two uncited facts
  2 – Roughly half the claims are cited
  1 – Only one or two claims cited
  0 – No citations at all despite making factual claims

ANSWER_RELEVANCE (AR)
  4 – Directly and completely answers the question
  3 – Mostly relevant; minor omissions or tangents
  2 – Partially relevant; misses a key part of the question
  1 – Tangentially related; mostly off-topic
  0 – Does not address the question at all

SPECIAL CASE — FALLBACK RESPONSE:
If the answer is a "no evidence" fallback phrase (e.g., "I could not find \
sufficient evidence…"), award G=4, CC=4, CP=4 if and only if the context \
genuinely does not contain the information. If the context DOES contain the \
answer and the system still returned a fallback, award AR=0 and G=1.

Return ONLY valid JSON — no prose, no markdown fences — in this exact schema:
{
  "groundedness":          {"score": <int 0-4>, "rationale": "<one sentence>"},
  "citation_correctness":  {"score": <int 0-4>, "rationale": "<one sentence>"},
  "citation_completeness": {"score": <int 0-4>, "rationale": "<one sentence>"},
  "answer_relevance":      {"score": <int 0-4>, "rationale": "<one sentence>"}
}
"""


async def judge(
    question: str,
    context_docs: list[dict],   # each: {"id": N, "title": str, "excerpt": str}
    answer: str,
    groq_model: str | None = None,
) -> JudgeScores | None:
    """
    Call Groq to evaluate one question/answer pair.
    Returns None if GROQ_API_KEY is unset or the call fails.
    """
    # Lazy import avoids triggering Settings.__init__ at module import time
    from app.core.config import settings

    if not settings.GROQ_API_KEY:
        logger.warning("GROQ_API_KEY not configured — skipping LLM judge")
        return None

    # Build context block (same numbered format the RAG system uses)
    context_parts: list[str] = []
    for doc in context_docs:
        header = f"[{doc['id']}] {doc.get('title', 'Untitled')}"
        excerpt = doc.get("excerpt", "").strip()
        context_parts.append(f"{header}\n{excerpt}")
    context_block = "\n\n---\n\n".join(context_parts) if context_parts else "(no documents retrieved)"

    human = (
        f"QUESTION:\n{question}\n\n"
        f"CONTEXT DOCUMENTS:\n{context_block}\n\n"
        f"SYSTEM ANSWER:\n{answer}"
    )

    llm = ChatGroq(
        api_key=settings.GROQ_API_KEY,
        model=groq_model or settings.GROQ_MODEL,
        temperature=0.0,
        max_tokens=512,
    )

    try:
        response = await llm.ainvoke([
            SystemMessage(content=_SYSTEM_PROMPT),
            HumanMessage(content=human),
        ])
        raw = str(response.content).strip()
    except Exception as exc:
        logger.error("Judge LLM call failed for %r: %s", question[:60], exc)
        return None

    # Strip markdown code fences if present
    raw_clean = re.sub(r"```(?:json)?\s*|\s*```", "", raw).strip()
    # Extract the outermost JSON object
    m = re.search(r"\{.*\}", raw_clean, re.DOTALL)
    if not m:
        logger.warning("Judge returned no JSON for %r: %s", question[:60], raw[:300])
        return None

    try:
        parsed = json.loads(m.group())
    except json.JSONDecodeError as exc:
        logger.warning("Judge JSON parse error for %r: %s", question[:60], exc)
        return None

    def _extract(key: str) -> tuple[float, str]:
        item = parsed.get(key, {})
        raw_score = item.get("score", 0)
        try:
            score = max(0, min(_MAX_SCORE, int(raw_score)))
        except (TypeError, ValueError):
            score = 0
        return round(score / _MAX_SCORE, 4), item.get("rationale", "")

    g_val,   g_rat   = _extract("groundedness")
    cc_val,  cc_rat  = _extract("citation_correctness")
    cp_val,  cp_rat  = _extract("citation_completeness")
    ar_val,  ar_rat  = _extract("answer_relevance")

    return JudgeScores(
        groundedness=g_val,
        citation_correctness=cc_val,
        citation_completeness=cp_val,
        answer_relevance=ar_val,
        rationale={
            "groundedness":          g_rat,
            "citation_correctness":  cc_rat,
            "citation_completeness": cp_rat,
            "answer_relevance":      ar_rat,
        },
        raw_response=raw,
    )
