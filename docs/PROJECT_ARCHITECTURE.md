# National Policy Information Portal — Project Architecture

## Identity

**Product:** National Policy Information Portal (NPIP)  
**Client:** Government of the People's Republic of Bangladesh  
**Nature:** Professional government information portal — multilingual agentic RAG Q&A system  
**Languages:** Bengali (বাংলা) · English  
**Initial Scope:** Six selected Bangladesh government ministries (extensible to all)

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                            BROWSER                                  │
│              React SPA (port 3000 local / 80 Railway)               │
└───────────────────────────┬─────────────────────────────────────────┘
                            │ HTTPS / HTTP
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       API GATEWAY (port 4000)                       │
│                   Fastify · Node.js · JWT auth                      │
│        Auth · Rate-limit · Audit · Route to RAG service             │
└──────────┬──────────────────────────────────┬───────────────────────┘
           │                                  │
           ▼                                  ▼
┌──────────────────┐               ┌─────────────────────────────────┐
│   PostgreSQL     │               │      RAG SERVICE (port 8000)    │
│   (metadata,     │               │   FastAPI · LangGraph · Python  │
│    users, docs,  │               │                                 │
│    audit, conv.) │               │  Agentic 10-node pipeline:      │
└──────────────────┘               │  Query Analysis                 │
                                   │  Language Detection             │
┌──────────────────┐               │  Ministry Routing               │
│     Redis        │               │  Query Planning                 │
│  (rate-limit,    │               │  Retrieval (Qdrant hybrid RRF)  │
│   session cache) │               │  Reranking (BGE cross-encoder)  │
└──────────────────┘               │  Evidence Validation            │
                                   │  [loop: Query Rewrite ↺]        │
┌──────────────────┐               │  Answer Generation (Groq)       │
│  Qdrant          │◄──────────────│  Citation Validation            │
│  (one collection,│               └─────────────────────────────────┘
│   metadata       │
│   filtered)      │               ┌─────────────────────────────────┐
└──────────────────┘               │   GROQ LLM + STT                │
                                   │   llama-3.1-70b-versatile       │
┌──────────────────┐               │   whisper-large-v3 (voice)      │
│  HuggingFace     │               └─────────────────────────────────┘
│  BGE-M3 model    │
│  BGE Reranker    │
│  (local, cached) │
└──────────────────┘
```

---

## Services

### 1. Frontend — React SPA

| Item | Value |
|---|---|
| Framework | React 18 + Vite 5 |
| Language | JavaScript / JSX — TypeScript is prohibited |
| Styling | Tailwind CSS 3 |
| Components | shadcn/ui (Radix UI primitives) |
| Animation | Motion (Framer Motion v11) |
| Icons | Lucide React |
| State | Zustand |
| Routing | React Router v6 |
| Data fetching | TanStack Query v5 |
| i18n | i18next + react-i18next |
| Build output | Static files → served by nginx |
| Deployment | Railway (nginx container, port 80) |

**Pages:**
- `/` — Dashboard: search, Q&A panel, ministries, map, recent docs, sidebar
- `/admin/*` — Admin: JWT-protected; crawl management, ingestion, documents, audit

**Stores (Zustand):**
- `uiStore` — `language` (en/bn), `sidebarOpen`, `darkMode`
- `useAuthStore` — JWT token for admin
- `toastStore` — notification queue

**i18n locale files:** `src/i18n/en/common.json` and `src/i18n/bn/common.json`  
Default namespace: `common`

---

### 2. API Gateway — Fastify (Node.js)

| Item | Value |
|---|---|
| Framework | Fastify v4 |
| Language | JavaScript ESM |
| Auth | `@fastify/jwt` — HS256 tokens, shared secret with RAG service |
| Rate limiting | `@fastify/rate-limit` — 100 req/min global, 20 req/min on `/search` |
| Security | `@fastify/helmet` — CSP delegated to nginx |
| Compression | `@fastify/compress` |
| Database | PostgreSQL via `postgres` (sql-template-tag driver) |
| Cache | Redis via `ioredis` |
| Deployment | Railway (Node.js, port 4000) |

**Route groups (`/api/v1`):**
- `auth` — login, token refresh
- `search` — proxies to RAG service; surface 503 on RAG unavailability
- `documents` — CRUD, list, filter
- `ministries` — list, detail
- `categories` — document type taxonomy
- `stats` — portal counters for dashboard widgets
- `admin` — crawl jobs, ingestion jobs, audit logs, sources (JWT-gated)

**Gateway → RAG communication:** Internal HTTP via `lib/rag-client.js` using `RAG_SERVICE_URL` env var.

---

### 3. RAG Service — FastAPI + LangGraph

| Item | Value |
|---|---|
| Framework | FastAPI |
| Language | Python 3.11 |
| Agent orchestration | LangGraph |
| LLM | Groq (llama-3.1-70b-versatile) via langchain-groq |
| Embeddings | BAAI/bge-m3 (1024-dim dense + sparse, multilingual EN+BN) |
| Reranker | BAAI/bge-reranker-v2-m3 (cross-encoder, multilingual) |
| Vector DB client | qdrant-client (async) |
| Document parsing | pypdf, PyMuPDF, python-docx, openpyxl |
| Web crawling | beautifulsoup4, trafilatura, lxml |
| Deployment | Railway (uvicorn, port 8000) |

**Agentic RAG Pipeline (LangGraph — 10-node):**

```
START
  ↓
[1] analyze_query_node      — intent, key terms, doc-type hints
  ↓
[2] detect_language_node    — Unicode codepoint heuristic (zero LLM cost)
  ↓
[3] route_ministry_node     — keyword → ministry ID mapping (zero LLM cost)
  ↓
[4] plan_query_node         — k, doc_type filter, strategy
  ↓
[5] retrieve_node           — Qdrant hybrid RRF (dense + sparse)
  ↓
[6] rerank_node             — BGE cross-encoder (query, chunk) pairs
  ↓
[7] validate_evidence_node  — score threshold gate
  ↓
  ├─ "ok" ────────────────────────────────────────────────────────┐
  │                                                               │
  └─ "rewrite" (retry_count < 2) → [8] rewrite_query_node ──→ [5]│
                                                                  │
                                         "give_up" (max retries) ─┘
                                                                  ▼
                                                    [9] generate_node
                                                          (Groq LLM)
                                                                  ↓
                                                  [10] validate_citations_node
                                                          (regex, no LLM)
                                                                  ↓
                                                                 END
```

**RAG State fields:**
```python
query, language, filters, limit           # input
detected_language                         # auto-detected: "en" | "bn"
query_intent, key_terms, doc_types_hint   # from analysis node
routed_ministry_ids                       # [] = all ministries
effective_query, retry_count              # active query for retrieval
retrieved_docs                            # (Document, score) pairs
evidence_ok                               # gate result
answer, sources, error                    # output
```

---

### 4. Databases

#### PostgreSQL (metadata)
Tables: `ministries`, `departments`, `sources`, `documents`, `document_versions`,  
`crawl_jobs`, `crawl_runs`, `ingestion_jobs`, `users`, `sessions`,  
`conversations`, `messages`, `bookmarks`, `feedback`, `audit_logs`

#### Qdrant (vectors)
- **One collection:** `npip_policies`
- Dense vectors: 1024-dim cosine (BGE-M3 dense encoder)
- Sparse vectors: lexical weights (BGE-M3 BM25-style)
- Retrieval: Reciprocal Rank Fusion (RRF) of both
- Ministry filtering: Qdrant payload filters on `ministry_id`, `document_type`, `language`, `date`

#### Redis
- Rate-limit counters
- Session cache
- (Future: queue for crawl/ingest jobs)

---

## The Six Initial Ministries

| ID | English Name | Bengali Name |
|---|---|---|
| `mle` | Ministry of Labour and Employment | শ্রম ও কর্মসংস্থান মন্ত্রণালয় |
| `moe` | Ministry of Education | শিক্ষা মন্ত্রণালয় |
| `moef` | Ministry of Environment, Forest and CC | পরিবেশ ও বন মন্ত্রণালয় |
| `moa` | Ministry of Agriculture | কৃষি মন্ত্রণালয় |
| `mohfw` | Ministry of Health and Family Welfare | স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয় |
| `mof` | Ministry of Finance | অর্থ মন্ত্রণালয় |

Adding more ministries later requires only: (1) add to `MINISTRY_REGISTRY` in `ingest/metadata.py`, (2) add crawl config to `CRAWL_REGISTRY`, (3) run ingestion — no other system changes.

---

## Document Types

`act` · `circular` · `policy` · `gazette` · `rule` · `order`

---

## Security Boundaries

- JWT (HS256, shared secret) between gateway ↔ frontend (admin) and gateway ↔ RAG service (admin endpoints)
- All admin RAG endpoints require `role: admin` in JWT payload
- nginx SSRF guard: `proxy_pass $backend` only resolves Docker-internal addresses
- RAG ingest SSRF guard: `ssrf_guard.py` blocks RFC-1918 and loopback during crawl
- Prompt injection: retrieved context always wrapped in `<context>` XML tags; LLM instructed to ignore instructions inside tags
- Query sanitization: control characters stripped, Unicode NFC-normalized before embedding

---

## Deployment (Railway)

Three Railway services in one project:

| Service | Root dir | Port |
|---|---|---|
| Frontend | `frontend/` | 80 |
| Gateway | `gateway/` | 4000 |
| RAG Service | `rag-service/` | 8000 |

Railway plugins: PostgreSQL · Redis  
External: Qdrant Cloud (free tier: 1 GB / ~50 000 document chunks)

Inter-service communication: Railway private networking (`*.railway.internal`)

---

## Design Rules

- Professional, institutional, government portal aesthetic
- Color palette: deep navy (`#060D1A`), Bangladesh green (`#006A4E`), Bangladesh red (`#F42A41`), gold (`#c8a84b`)
- Subtle glassmorphism panels, premium typography
- No "AI" terminology anywhere in the UI
- No chatbot icons, robot illustrations, sparkle icons
- No AI-branded visual language
