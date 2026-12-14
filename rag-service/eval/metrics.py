"""
Retrieval quality metrics for the NPIP RAG evaluation.

All functions take a binary relevance vector (1 = relevant, 0 = not relevant)
listed in retrieval rank order (index 0 = top-ranked result).

Vacuous cases (no relevant documents expected) always return 1.0 so that
no-answer questions don't unfairly drag down aggregate scores.
"""
from __future__ import annotations

import math
from dataclasses import dataclass


@dataclass
class RetrievalMetrics:
    recall_at_k:    float
    precision_at_k: float
    mrr:            float
    ndcg_at_k:      float
    k: int
    n_relevant_expected: int
    n_relevant_retrieved: int
    n_retrieved: int
    vacuous: bool  # True when no relevant docs were expected (no-answer question)


# ── Individual metric functions ────────────────────────────────────────────────

def recall_at_k(relevance: list[int], k: int) -> float:
    n_rel = sum(relevance)
    if n_rel == 0:
        return 1.0           # vacuously correct: nothing expected
    return min(sum(relevance[:k]) / n_rel, 1.0)


def precision_at_k(relevance: list[int], k: int) -> float:
    if k == 0:
        return 0.0
    return sum(relevance[:k]) / k


def reciprocal_rank(relevance: list[int]) -> float:
    """Rank of the first relevant result (1-indexed), inverted. 0 if none found."""
    for rank, rel in enumerate(relevance, start=1):
        if rel:
            return 1.0 / rank
    return 0.0


def dcg_at_k(relevance: list[int], k: int) -> float:
    """Discounted Cumulative Gain at K (binary relevance)."""
    return sum(
        rel / math.log2(i + 2)          # log2(rank + 1), rank is 1-indexed
        for i, rel in enumerate(relevance[:k])
    )


def ndcg_at_k(relevance: list[int], k: int) -> float:
    """Normalized DCG at K."""
    ideal = sorted(relevance, reverse=True)
    idcg  = dcg_at_k(ideal, k)
    if idcg == 0:
        return 1.0           # vacuously correct
    return dcg_at_k(relevance, k) / idcg


# ── Composite ─────────────────────────────────────────────────────────────────

def compute_retrieval_metrics(
    relevance: list[int],
    k: int,
    n_relevant_expected: int | None = None,
) -> RetrievalMetrics:
    """
    Compute all four retrieval metrics for a single query.

    `relevance` must be ordered by retrieval rank (index 0 = top result).
    It may be shorter than K if fewer than K documents were retrieved.
    """
    # Pad with zeros if fewer than K docs were retrieved
    padded = relevance + [0] * max(0, k - len(relevance))

    vac = sum(relevance) == 0   # no relevant docs → vacuous

    return RetrievalMetrics(
        recall_at_k=recall_at_k(padded, k),
        precision_at_k=precision_at_k(padded, k),
        mrr=reciprocal_rank(padded),
        ndcg_at_k=ndcg_at_k(padded, k),
        k=k,
        n_relevant_expected=n_relevant_expected if n_relevant_expected is not None else sum(relevance),
        n_relevant_retrieved=sum(relevance[:k]),
        n_retrieved=len(relevance),
        vacuous=vac,
    )
