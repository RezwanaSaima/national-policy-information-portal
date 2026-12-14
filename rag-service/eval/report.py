"""
Evaluation report formatter.

print_report()  — pretty-prints a summary table to the terminal
save_report()   — writes the full per-question detail to a JSON file
aggregate()     — computes overall + per-category averaged metrics
"""
from __future__ import annotations

import json
from dataclasses import asdict
from datetime import datetime
from pathlib import Path
from typing import Optional

from eval.evaluator import EvalResult

# ── Aggregation ───────────────────────────────────────────────────────────────

def _mean(vals: list[float]) -> Optional[float]:
    return round(sum(vals) / len(vals), 4) if vals else None


def aggregate(results: list[EvalResult]) -> dict:
    """Return overall and per-category averaged metrics."""

    def _summarise(subset: list[EvalResult]) -> dict:
        ok       = [r for r in subset if not r.error]
        ret_ok   = [r for r in ok if r.retrieval and not r.retrieval.vacuous]
        judge_ok = [r for r in ok if r.judge_scores]
        no_ans   = [r for r in ok if not r.has_answer]

        return {
            "n_questions":        len(subset),
            "n_errors":           sum(1 for r in subset if r.error),
            # Retrieval (non-vacuous only)
            "recall_at_k":        _mean([r.retrieval.recall_at_k    for r in ret_ok]),
            "precision_at_k":     _mean([r.retrieval.precision_at_k for r in ret_ok]),
            "mrr":                _mean([r.retrieval.mrr             for r in ret_ok]),
            "ndcg_at_k":          _mean([r.retrieval.ndcg_at_k       for r in ret_ok]),
            "n_retrieval_scored": len(ret_ok),
            # Generation (judge scored)
            "groundedness":           _mean([r.judge_scores.groundedness          for r in judge_ok]),
            "citation_correctness":   _mean([r.judge_scores.citation_correctness  for r in judge_ok]),
            "citation_completeness":  _mean([r.judge_scores.citation_completeness for r in judge_ok]),
            "answer_relevance":       _mean([r.judge_scores.answer_relevance      for r in judge_ok]),
            "n_judge_scored":         len(judge_ok),
            # No-answer detection
            "no_answer_correct": (
                round(sum(1 for r in no_ans if r.correct_fallback) / len(no_ans), 4)
                if no_ans else None
            ),
            "n_no_answer": len(no_ans),
        }

    categories = sorted({r.category for r in results})
    return {
        "overall":     _summarise(results),
        "by_category": {cat: _summarise([r for r in results if r.category == cat])
                        for cat in categories},
    }


# ── Terminal report ───────────────────────────────────────────────────────────

def _fmt(v: float | None, width: int = 7) -> str:
    if v is None:
        return " " * (width - 3) + "n/a"
    return f"{v:>{width}.1%}"


def print_report(results: list[EvalResult], k: int) -> None:
    agg = aggregate(results)
    ov  = agg["overall"]

    W = 60
    bar = "-" * W

    print(f"\n{'=' * W}")
    print(f"  NPIP RAG Evaluation  --  {datetime.now():%Y-%m-%d %H:%M}")
    print(f"{'=' * W}")
    print(f"  Questions : {ov['n_questions']}  |  Errors : {ov['n_errors']}  |  K = {k}")
    print(f"  Retrieval scored : {ov['n_retrieval_scored']}  |  Judge scored : {ov['n_judge_scored']}")

    # ── Retrieval ──────────────────────────────────────────────
    print(f"\n  {'RETRIEVAL METRICS':^{W-2}}  (proxy relevance, K={k}, non-vacuous Qs only)")
    print(f"  {bar}")
    for label, key in [
        ("Recall@K",    "recall_at_k"),
        ("Precision@K", "precision_at_k"),
        ("MRR",         "mrr"),
        ("NDCG@K",      "ndcg_at_k"),
    ]:
        print(f"  {label:<32} {_fmt(ov[key])}")

    # ── Generation quality ─────────────────────────────────────
    print(f"\n  {'GENERATION QUALITY':^{W-2}}  (LLM judge, 0 → 1)")
    print(f"  {bar}")
    for label, key in [
        ("Groundedness",          "groundedness"),
        ("Citation correctness",  "citation_correctness"),
        ("Citation completeness", "citation_completeness"),
        ("Answer relevance",      "answer_relevance"),
    ]:
        print(f"  {label:<32} {_fmt(ov[key])}")

    # ── No-answer detection ────────────────────────────────────
    if ov["no_answer_correct"] is not None:
        print(f"\n  {'NO-ANSWER DETECTION':^{W-2}}")
        print(f"  {bar}")
        print(
            f"  {'Correct fallback rate':<32} {_fmt(ov['no_answer_correct'])}"
            f"  ({ov['n_no_answer']} questions)"
        )

    # ── Per-category breakdown ─────────────────────────────────
    print(f"\n  {'BY CATEGORY':^{W-2}}")
    hdr = f"  {'Category':<24}  {'R@K':>6}  {'P@K':>6}  {'MRR':>6}  {'NDCG':>6}  {'GND':>6}  {'REL':>6}"
    print(f"  {bar}")
    print(hdr)
    print(f"  {bar}")
    for cat, m in agg["by_category"].items():
        print(
            f"  {cat:<24}"
            f"  {_fmt(m['recall_at_k'], 6)}"
            f"  {_fmt(m['precision_at_k'], 6)}"
            f"  {_fmt(m['mrr'], 6)}"
            f"  {_fmt(m['ndcg_at_k'], 6)}"
            f"  {_fmt(m['groundedness'], 6)}"
            f"  {_fmt(m['answer_relevance'], 6)}"
        )
    print(f"{'=' * W}\n")

    # ── Per-question detail ────────────────────────────────────
    print("  PER-QUESTION DETAIL")
    print(f"  {bar}")
    for r in results:
        status = "ERR" if r.error else ("FB✓" if r.is_fallback and not r.has_answer else ("FB✗" if r.is_fallback and r.has_answer else "OK "))
        ret    = f"R@K={r.retrieval.recall_at_k:.2f}" if r.retrieval else "R@K= n/a"
        gnd    = f"G={r.judge_scores.groundedness:.2f}" if r.judge_scores else "G= n/a"
        rel    = f"AR={r.judge_scores.answer_relevance:.2f}" if r.judge_scores else "AR= n/a"
        print(f"  {r.id}  [{status}]  {ret}  {gnd}  {rel}  {r.question[:48]}")
    print()


# ── JSON save ─────────────────────────────────────────────────────────────────

def save_report(results: list[EvalResult], output_dir: Path, k: int) -> Path:
    output_dir.mkdir(parents=True, exist_ok=True)
    ts       = datetime.now().strftime("%Y%m%d_%H%M%S")
    out_path = output_dir / f"eval_{ts}.json"

    def _serialise_result(r: EvalResult) -> dict:
        ret = None
        if r.retrieval:
            ret = {
                "recall_at_k":    r.retrieval.recall_at_k,
                "precision_at_k": r.retrieval.precision_at_k,
                "mrr":            r.retrieval.mrr,
                "ndcg_at_k":      r.retrieval.ndcg_at_k,
                "vacuous":        r.retrieval.vacuous,
            }
        jud = None
        if r.judge_scores:
            jud = {
                "groundedness":          r.judge_scores.groundedness,
                "citation_correctness":  r.judge_scores.citation_correctness,
                "citation_completeness": r.judge_scores.citation_completeness,
                "answer_relevance":      r.judge_scores.answer_relevance,
                "rationale":             r.judge_scores.rationale,
            }
        return {
            "id":               r.id,
            "category":         r.category,
            "question":         r.question,
            "language":         r.language,
            "has_answer":       r.has_answer,
            "difficulty":       r.difficulty,
            "n_retrieved":      r.n_retrieved,
            "relevance_vector": r.relevance_vector,
            "is_fallback":      r.is_fallback,
            "correct_fallback": r.correct_fallback,
            "answer":           r.answer[:600] if r.answer else "",
            "retrieval":        ret,
            "judge":            jud,
            "error":            r.error,
        }

    payload = {
        "timestamp": datetime.now().isoformat(),
        "k":         k,
        "aggregate": aggregate(results),
        "results":   [_serialise_result(r) for r in results],
    }

    out_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return out_path
