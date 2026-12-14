"""
RAG evaluation orchestrator for the NPIP system.

For each test question this module:
  1. Invokes the LangGraph RAG pipeline (retrieve → rerank → generate)
  2. Computes proxy relevance for every retrieved source
  3. Calculates retrieval metrics (Recall@K, Precision@K, MRR, NDCG@K)
  4. Calls the LLM judge for generation quality metrics
  5. Returns a structured EvalResult

Proxy relevance definition (no gold-labelled corpus required):
  A source is "relevant" if its ministryId is in expected_ministry_ids
  OR its excerpt/title contains at least one expected_keyword.
  For no-answer questions all relevance signals are empty, so the
  retrieval metrics become vacuous (1.0) by convention — the key signal
  for those questions is `correct_fallback`.
"""
from __future__ import annotations

import asyncio
import json
import logging
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

from eval.judge import JudgeScores, judge
from eval.metrics import RetrievalMetrics, compute_retrieval_metrics

logger = logging.getLogger(__name__)

# Substrings that identify the "insufficient evidence" fallback answer
_FALLBACK_MARKERS = (
    "I could not find sufficient evidence",
    "উপলব্ধ সরকারি উৎসে",
)

_TEST_SET_PATH = Path(__file__).parent / "test_set.jsonl"


def load_test_set(path: Path = _TEST_SET_PATH) -> list[dict]:
    questions: list[dict] = []
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                questions.append(json.loads(line))
    return questions


def _proxy_relevance(source: dict, question: dict) -> int:
    """Return 1 if the source is relevant according to proxy signals."""
    expected_ids = set(question.get("expected_ministry_ids", []))
    expected_kw  = [kw.lower() for kw in question.get("expected_keywords", [])]

    # Combine title + excerpt for keyword search
    haystack = (
        (source.get("title", "") or "") + " " +
        (source.get("titleBn", "") or "") + " " +
        (source.get("excerpt", "") or "")
    ).lower()

    ministry_hit = bool(expected_ids) and source.get("ministryId", "") in expected_ids
    keyword_hit  = bool(expected_kw) and any(kw in haystack for kw in expected_kw)

    # Either signal is sufficient; absence of both ⟹ not relevant
    if expected_ids and expected_kw:
        relevant = ministry_hit or keyword_hit
    elif expected_ids:
        relevant = ministry_hit
    elif expected_kw:
        relevant = keyword_hit
    else:
        relevant = False

    return 1 if relevant else 0


def _is_fallback(answer: str) -> bool:
    return any(marker in answer for marker in _FALLBACK_MARKERS)


@dataclass
class EvalResult:
    # Identity
    id:         str
    category:   str
    question:   str
    language:   str
    has_answer: bool
    difficulty: str

    # Retrieval
    n_retrieved:      int             = 0
    relevance_vector: list[int]       = field(default_factory=list)
    retrieval:        Optional[RetrievalMetrics] = None

    # Generation
    answer:           str  = ""
    is_fallback:      bool = False
    correct_fallback: bool = False   # meaningful only when has_answer=False

    # Judge scores
    judge_scores: Optional[JudgeScores] = None

    # Error
    error: Optional[str] = None


async def _evaluate_one(
    question: dict,
    graph,
    k: int,
    skip_judge: bool,
) -> EvalResult:
    result = EvalResult(
        id=question["id"],
        category=question["category"],
        question=question["question"],
        language=question.get("language", "en"),
        has_answer=question.get("has_answer", True),
        difficulty=question.get("difficulty", "medium"),
    )

    # ── 1. Run RAG pipeline ───────────────────────────────────────────────────
    try:
        state = await graph.ainvoke({
            "query":          question["question"],
            "language":       question.get("language", "en"),
            "filters":        {},
            "limit":          k,
            "retrieved_docs": [],
            "answer":         "",
            "sources":        [],
            "error":          None,
        })
    except Exception as exc:
        logger.error("[%s] Graph error: %s", question["id"], exc)
        result.error = str(exc)
        return result

    sources = state.get("sources", [])    # list[dict] formatted by generate_node
    answer  = state.get("answer", "")

    result.answer      = answer
    result.n_retrieved = len(sources)
    result.is_fallback = _is_fallback(answer)

    if not result.has_answer:
        result.correct_fallback = result.is_fallback

    # ── 2. Proxy relevance + retrieval metrics ────────────────────────────────
    relevance = [_proxy_relevance(s, question) for s in sources]
    result.relevance_vector = relevance
    result.retrieval = compute_retrieval_metrics(relevance, k)

    # ── 3. LLM judge ─────────────────────────────────────────────────────────
    # Skip judge when:
    #   • --skip-judge flag is set
    #   • No-answer question AND system correctly returned fallback
    should_judge = (
        not skip_judge
        and not (not result.has_answer and result.is_fallback)
    )

    if should_judge:
        context_docs = [
            {
                "id":      i + 1,
                "title":   s.get("title", ""),
                "excerpt": s.get("excerpt", ""),
            }
            for i, s in enumerate(sources)
        ]
        result.judge_scores = await judge(
            question=question["question"],
            context_docs=context_docs,
            answer=answer,
        )

    return result


async def run_evaluation(
    test_set: list[dict],
    k: int = 5,
    skip_judge: bool = False,
    category_filter: str | None = None,
    limit: int | None = None,
) -> list[EvalResult]:
    """
    Run the full evaluation pipeline.

    Imports the RAG graph lazily so that model loading only happens when
    this function is called (not at import time).
    """
    from app.rag.graph import get_rag_graph

    if category_filter:
        test_set = [q for q in test_set if q["category"] == category_filter]
    if limit:
        test_set = test_set[:limit]

    if not test_set:
        logger.warning("Empty test set after filtering.")
        return []

    graph   = get_rag_graph()
    results: list[EvalResult] = []

    for i, question in enumerate(test_set, start=1):
        logger.info(
            "[%d/%d] %s  %s",
            i, len(test_set), question["id"], question["question"][:70],
        )
        result = await _evaluate_one(question, graph, k, skip_judge)
        results.append(result)

        # Brief pause between questions to avoid Groq rate-limiting on judge calls
        if not skip_judge and i < len(test_set):
            await asyncio.sleep(0.8)

    return results
