# Data Ingestion Guide

This guide explains how to get government policy documents into the Qdrant vector store so the RAG search pipeline can retrieve them.

---

## Overview

All documents are stored in a **single Qdrant collection** (`npip_policies`). Ministry identity is a filterable metadata field — there is never a separate collection per ministry.

Each document is:
1. Read and split into chunks (~800 tokens with 100-token overlap)
2. Embedded with **BGE-M3** (produces 1024-dim dense + sparse vectors simultaneously)
3. Upserted into Qdrant with a rich metadata payload

At query time, hybrid retrieval combines dense cosine similarity and sparse BM25 using Reciprocal Rank Fusion (RRF), then the BGE cross-encoder reranker rescores the top-k candidates.

---

## Prerequisites

```bash
cd rag-service

python -m venv .venv
source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Copy and fill in env vars
cp .env.example .env
# Required: QDRANT_URL, QDRANT_API_KEY (if cloud), GROQ_API_KEY
```

BGE-M3 (~2.2 GB) downloads on first use and caches to `~/.cache/huggingface/` or `HF_HOME`.

---

## Step 1 — Create the collection

Run once per Qdrant instance:

```bash
python ingest_cli.py setup
```

This creates the `npip_policies` collection with:
- `dense` vector: cosine similarity, 1024 dimensions
- `sparse` vector: BM25 dot-product
- Payload indexes on: `ministry_id`, `document_type`, `language`, `date`

---

## Step 2 — Ingest documents

### Option A: Single file

```bash
python ingest_cli.py ingest \
  --file path/to/document.pdf \
  --ministry mof \
  --type policy \
  --title "National Budget 2024-25" \
  --title-bn "জাতীয় বাজেট ২০২৪-২৫" \
  --date 2024-06-01 \
  --language EN \
  --url "https://mof.portal.gov.bd/budget2024.pdf"
```

**Flags:**

| Flag | Required | Values | Description |
|---|---|---|---|
| `--file` | yes (or --manifest) | Path | PDF, DOCX, or XLSX file |
| `--ministry` | yes | Ministry ID (see below) | Which ministry owns this document |
| `--type` | yes | `act`, `circular`, `policy`, `gazette`, `rule`, `order` | Document type |
| `--title` | yes | String | English title |
| `--title-bn` | no | String | Bengali title |
| `--date` | no | `YYYY-MM-DD` | Publication date |
| `--language` | no | `EN`, `BN`, `EN+BN` | Document language (default: `EN`) |
| `--url` | no | URL | Public URL of the source file |

### Option B: JSON manifest (recommended for bulk ingestion)

Create a manifest file `my_manifest.json`:

```json
[
  {
    "file_path": "docs/budget2024.pdf",
    "ministry_id": "mof",
    "doc_type": "policy",
    "title": "National Budget 2024-25 at a Glance",
    "title_bn": "জাতীয় বাজেট ২০২৪-২৫ একনজরে",
    "date": "2024-06-06",
    "language": "EN",
    "file_url": "https://mof.portal.gov.bd/..."
  },
  {
    "file_path": "docs/wage_gazette.pdf",
    "ministry_id": "mle",
    "doc_type": "gazette",
    "title": "Garment Workers Minimum Wage Notification 2023",
    "title_bn": "পোশাক শ্রমিকদের ন্যূনতম মজুরি বিজ্ঞপ্তি ২০২৩",
    "date": "2023-10-20",
    "language": "EN+BN",
    "file_url": "https://mole.gov.bd/..."
  }
]
```

```bash
python ingest_cli.py ingest --manifest my_manifest.json
```

The CLI processes entries sequentially, logging success/failure for each.

---

## Step 3 — Verify

```bash
python ingest_cli.py stats
```

Expected output:
```
Collection  : npip_policies
Status      : green
Points      : 18540
Vectors     : 18540
Dense dim   : 1024
```

---

## Web crawler (optional)

The `crawl_cli.py` tool discovers and downloads PDF links from ministry websites automatically:

```bash
python crawl_cli.py crawl --ministry mof --output-dir ./docs/mof/
```

Then ingest the downloaded files via manifest.

Crawl configs are defined per ministry in `ingest/metadata.py` under `CRAWL_REGISTRY`. Each config specifies seed URLs, allowed domains, and BFS depth limit.

---

## Resetting the collection

**Destructive — deletes all vectors:**

```bash
python ingest_cli.py reset --confirm
```

Then re-run `setup` and re-ingest all documents.

---

## Supported file types

| Extension | Parser |
|---|---|
| `.pdf` | PyMuPDF (fast) + pypdf (fallback) |
| `.docx` | python-docx |
| `.xlsx` | openpyxl |

HTML ministry pages are handled by the crawler (trafilatura extracts clean text before chunking).

---

## Chunking strategy

| Parameter | Value |
|---|---|
| Chunk size | ~800 tokens |
| Chunk overlap | ~100 tokens |
| Boundary respect | Paragraph / sentence |
| Metadata attached | document ID, title, ministry ID, type, page, chunk index, date |

Each chunk is independently retrievable. Page numbers and chunk indices allow the frontend to link back to the exact position in the source document.

---

## Production ingestion (Railway)

Point the CLI at your production Qdrant cluster:

```bash
QDRANT_URL=https://your-cluster.qdrant.io \
QDRANT_API_KEY=your-api-key \
GROQ_API_KEY=your-groq-key \
python ingest_cli.py setup

QDRANT_URL=https://your-cluster.qdrant.io \
QDRANT_API_KEY=your-api-key \
GROQ_API_KEY=your-groq-key \
python ingest_cli.py ingest --manifest docs/manifest.json
```

The manifest in `rag-service/docs/manifest.json` contains the initial seed document set.
