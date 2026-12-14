"""
Agentic RAG graph — 10 nodes, 2 LLM calls per request.

Normal flow:
  START → detect_language → analyze_query → identify_ministry → rewrite_query
        → retrieve_documents → evaluate_relevance → validate_evidence
        → generate_answer → validate_citations → format_response → END

Insufficient-evidence shortcut (conditional edge after validate_evidence):
  validate_evidence → format_response → END  (skips generate_answer + validate_citations)
"""
from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING

from langgraph.graph import END, START, StateGraph

from app.rag.nodes import (
    analyze_query,
    detect_language,
    evaluate_relevance,
    format_response,
    generate_answer,
    identify_ministry,
    retrieve_documents,
    rewrite_query,
    should_generate,
    validate_citations,
    validate_evidence,
)
from app.rag.state import RAGState

if TYPE_CHECKING:
    from langgraph.graph.graph import CompiledGraph


def _build() -> "CompiledGraph":
    workflow = StateGraph(RAGState)

    # ── Register nodes ────────────────────────────────────────────────────────
    workflow.add_node("detect_language",     detect_language)
    workflow.add_node("analyze_query",       analyze_query)
    workflow.add_node("identify_ministry",   identify_ministry)
    workflow.add_node("rewrite_query",       rewrite_query)
    workflow.add_node("retrieve_documents",  retrieve_documents)
    workflow.add_node("evaluate_relevance",  evaluate_relevance)
    workflow.add_node("validate_evidence",   validate_evidence)
    workflow.add_node("generate_answer",     generate_answer)
    workflow.add_node("validate_citations",  validate_citations)
    workflow.add_node("format_response",     format_response)

    # ── Linear edges ──────────────────────────────────────────────────────────
    workflow.add_edge(START,                 "detect_language")
    workflow.add_edge("detect_language",     "analyze_query")
    workflow.add_edge("analyze_query",       "identify_ministry")
    workflow.add_edge("identify_ministry",   "rewrite_query")
    workflow.add_edge("rewrite_query",       "retrieve_documents")
    workflow.add_edge("retrieve_documents",  "evaluate_relevance")
    workflow.add_edge("evaluate_relevance",  "validate_evidence")

    # ── Conditional edge: skip generation when evidence is insufficient ───────
    workflow.add_conditional_edges(
        "validate_evidence",
        should_generate,
        {
            "generate_answer": "generate_answer",
            "format_response": "format_response",
        },
    )

    workflow.add_edge("generate_answer",    "validate_citations")
    workflow.add_edge("validate_citations", "format_response")
    workflow.add_edge("format_response",    END)

    return workflow.compile()


@lru_cache(maxsize=1)
def get_rag_graph() -> "CompiledGraph":
    """Singleton — compiled once and reused across all requests."""
    return _build()
