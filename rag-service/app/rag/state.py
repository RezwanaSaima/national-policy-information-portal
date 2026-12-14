from __future__ import annotations

from typing import Any, Optional
from typing_extensions import TypedDict
from langchain_core.documents import Document


class RAGState(TypedDict):
    # ── Input (set by the route handler) ─────────────────────────────────────
    query: str
    language: str                               # "en" | "bn" | "both"
    filters: dict[str, Any]                     # explicit filters from the request
    limit: int

    # ── Node 1: Language detection ────────────────────────────────────────────
    detected_language: str                      # "en" | "bn" | "mixed"

    # ── Node 2: Query analysis ────────────────────────────────────────────────
    query_intent: str                           # "policy_lookup" | "legal_clarification" | "procedure" | "definition" | "general"
    query_topics: list[str]                     # extracted policy topics

    # ── Node 3: Ministry identification ──────────────────────────────────────
    identified_ministry: Optional[str]          # ministry id or None (search all)
    ministry_confidence: float                  # 0.0–1.0

    # ── Node 4: Query reformulation ───────────────────────────────────────────
    reformulated_query: str                     # improved query for retrieval

    # ── Node 5: Retrieval ─────────────────────────────────────────────────────
    retrieved_docs: list[tuple[Document, float]]

    # ── Node 6: Relevance evaluation (cross-encoder reranking) ───────────────
    relevant_docs: list[tuple[Document, float]] # filtered to actually relevant docs
    relevance_evaluation: str                   # "sufficient" | "partial" | "insufficient"

    # ── Node 7: Evidence validation ───────────────────────────────────────────
    evidence_status: str                        # "supported" | "partial" | "insufficient"

    # ── Node 8: Answer generation ─────────────────────────────────────────────
    answer: str
    key_points: list[str]
    follow_ups: list[str]

    # ── Node 9: Citation validation ───────────────────────────────────────────
    validated_citation_count: int

    # ── Final output ──────────────────────────────────────────────────────────
    sources: list[dict[str, Any]]

    # ── Error ─────────────────────────────────────────────────────────────────
    error: Optional[str]
