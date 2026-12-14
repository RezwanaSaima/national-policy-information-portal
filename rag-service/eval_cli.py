"""
NPIP RAG Evaluation CLI.

Commands
--------
eval            Run the full evaluation on the test set.
report          Re-print summary of a previously saved evaluation JSON.
list-categories List the categories in the test set.

Examples
--------
# Full evaluation with LLM judge (requires Qdrant + Groq)
python eval_cli.py eval

# Retrieval metrics only — no LLM calls for judging (fast, no Groq needed)
python eval_cli.py eval --skip-judge

# Smoke test: first 5 questions, skip judge
python eval_cli.py eval --limit 5 --skip-judge

# Only the no-answer category (tests fallback detection, no Qdrant data needed)
python eval_cli.py eval --category no_answer --skip-judge

# Different K and save directory
python eval_cli.py eval --k 10 --output eval/results/

# Re-read a saved report
python eval_cli.py report eval/results/eval_20260810_143000.json

# List categories
python eval_cli.py list-categories
"""
from __future__ import annotations

import argparse
import asyncio
import json
import logging
import sys
from pathlib import Path

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

_RESULTS_DIR = Path(__file__).parent / "eval" / "results"


# ── Sub-command handlers ───────────────────────────────────────────────────────

async def _cmd_eval(args: argparse.Namespace) -> None:
    from eval.evaluator import load_test_set, run_evaluation
    from eval.report import print_report, save_report

    test_set = load_test_set()
    logger.info("Loaded %d questions from test set", len(test_set))

    if args.category:
        cats = {q["category"] for q in test_set}
        if args.category not in cats:
            print(f"Unknown category {args.category!r}. Available: {', '.join(sorted(cats))}")
            sys.exit(1)

    print(f"\nStarting evaluation  (K={args.k}, judge={'OFF' if args.skip_judge else 'ON'})")
    if args.category:
        print(f"Category filter: {args.category}")
    if args.limit:
        print(f"Question limit: {args.limit}")
    print()

    results = await run_evaluation(
        test_set=test_set,
        k=args.k,
        skip_judge=args.skip_judge,
        category_filter=args.category or None,
        limit=args.limit or None,
    )

    print_report(results, k=args.k)

    out_dir  = Path(args.output)
    out_path = save_report(results, output_dir=out_dir, k=args.k)
    print(f"  Full results saved → {out_path}\n")


def _cmd_report(args: argparse.Namespace) -> None:
    path = Path(args.file)
    if not path.exists():
        print(f"File not found: {path}", file=sys.stderr)
        sys.exit(1)

    data = json.loads(path.read_text(encoding="utf-8"))
    k    = data.get("k", 5)
    agg  = data.get("aggregate", {})
    ov   = agg.get("overall", {})

    def _p(v: float | None) -> str:
        return f"{v:.1%}" if v is not None else "n/a"

    W = 52
    print(f"\n{'=' * W}")
    print(f"  Report: {path.name}")
    print(f"  Saved:  {data.get('timestamp', '?')}")
    print(f"  K={k}  |  Questions: {ov.get('n_questions','?')}  |  Errors: {ov.get('n_errors','?')}")
    print(f"{'-' * W}")
    print(f"  Recall@{k}              {_p(ov.get('recall_at_k'))}")
    print(f"  Precision@{k}           {_p(ov.get('precision_at_k'))}")
    print(f"  MRR                    {_p(ov.get('mrr'))}")
    print(f"  NDCG@{k}               {_p(ov.get('ndcg_at_k'))}")
    print(f"{'-' * W}")
    print(f"  Groundedness           {_p(ov.get('groundedness'))}")
    print(f"  Citation correctness   {_p(ov.get('citation_correctness'))}")
    print(f"  Citation completeness  {_p(ov.get('citation_completeness'))}")
    print(f"  Answer relevance       {_p(ov.get('answer_relevance'))}")

    na = ov.get("no_answer_correct")
    if na is not None:
        print(f"{'-' * W}")
        print(f"  No-answer detection    {_p(na)}  ({ov.get('n_no_answer','?')} questions)")

    print(f"{'-' * W}")
    print("  By category:")
    for cat, m in agg.get("by_category", {}).items():
        print(
            f"    {cat:<22}  R@K={_p(m.get('recall_at_k'))}  "
            f"GND={_p(m.get('groundedness'))}  AR={_p(m.get('answer_relevance'))}"
        )
    print(f"{'=' * W}\n")


def _cmd_list_categories(_args: argparse.Namespace) -> None:
    from eval.evaluator import load_test_set
    questions = load_test_set()
    cats: dict[str, int] = {}
    for q in questions:
        cats[q["category"]] = cats.get(q["category"], 0) + 1
    print(f"\n  {'Category':<28} Questions")
    print(f"  {'-'*38}")
    for cat, n in sorted(cats.items()):
        print(f"  {cat:<28} {n}")
    print()


# ── Argument parser ────────────────────────────────────────────────────────────

def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="eval_cli",
        description="NPIP RAG Evaluation CLI",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    sub = parser.add_subparsers(dest="command", required=True)

    # eval
    p_eval = sub.add_parser("eval", help="Run evaluation on the test set")
    p_eval.add_argument(
        "--k", type=int, default=5,
        help="Retrieval cutoff K (default: 5)",
    )
    p_eval.add_argument(
        "--skip-judge", action="store_true",
        help="Skip LLM-as-judge — retrieval metrics only",
    )
    p_eval.add_argument(
        "--category", default="",
        help="Evaluate only one category (e.g. no_answer)",
    )
    p_eval.add_argument(
        "--limit", type=int, default=0,
        help="Limit to first N questions (0 = all)",
    )
    p_eval.add_argument(
        "--output", default=str(_RESULTS_DIR),
        help=f"Output directory for JSON results (default: {_RESULTS_DIR})",
    )

    # report
    p_rep = sub.add_parser("report", help="Print summary of a saved evaluation JSON")
    p_rep.add_argument("file", help="Path to eval_*.json file")

    # list-categories
    sub.add_parser("list-categories", help="List test set categories and question counts")

    return parser


def main() -> None:
    parser = _build_parser()
    args   = parser.parse_args()

    if args.command == "eval":
        asyncio.run(_cmd_eval(args))
    elif args.command == "report":
        _cmd_report(args)
    elif args.command == "list-categories":
        _cmd_list_categories(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
