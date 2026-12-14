# National Policy Information Portal — Implementation Plan

## Phase Structure

Each phase has a precise scope. No phase bleeds into the next.  
Do not start a phase until the previous is complete and confirmed.

---

## PHASE 0 — Foundation (Complete)

**Goal:** Agree on architecture, tech stack, and constraints before writing any code.

**Deliverables:**
- [x] `docs/PROJECT_ARCHITECTURE.md`
- [x] `docs/IMPLEMENTATION_PLAN.md`
- [x] `docs/TECH_STACK.md`

**Rules established:**
- Six initial ministries: mle, moe, moef, moa, mohfw, mof
- One Qdrant collection: `npip_policies`
- JavaScript-only frontend
- Groq for LLM
- No AI terminology in UI

---

## PHASE 1 — Infrastructure & Data Layer

**Goal:** All services start, connect to each other, and the database schema is seeded.

### 1.1 Docker / Local Environment
- All five services healthy: qdrant, postgres, redis, rag-service, gateway, frontend
- Health endpoints return 200 on all services
- nginx proxy routes `/api/` correctly to gateway

### 1.2 Database
- PostgreSQL schema applied (`infrastructure/sql/schema.sql`)
- Six ministries seeded into `ministries` table
- Sources table populated for the six ministry crawl endpoints

### 1.3 Qdrant Collection
- Collection `npip_policies` created with correct vector config
  - Dense: 1024-dim cosine
  - Sparse: BM25-style lexical weights
  - Payload indexes: `ministry_id`, `document_type`, `language`, `date`
- Auto-created by RAG service lifespan if not exists

### 1.4 Sample Data Seed
- 14 sample policy text chunks (from `app/seed/sample_data.py`)
- Embedded with BGE-M3 on first startup if collection is empty
- Covers: Education Policy, Labour Act, Health Policy, RTI Act, Budget, Agriculture Policy, DSA, Environment Act
- Enables end-to-end smoke test without real crawled documents

**Exit criteria:** `docker compose up` → all services healthy → `GET /health` → 200 everywhere → search returns seeded data answer

---

## PHASE 2 — Agentic RAG Pipeline

**Goal:** Replace the 3-node linear graph with the full 10-node agentic pipeline.

### 2.1 State Schema (`app/rag/state.py`)
Add fields:
- `detected_language: str` — "en" | "bn"
- `query_intent: str` — "factual" | "procedural" | "definitional"
- `key_terms: list[str]`
- `doc_types_hint: list[str]`
- `routed_ministry_ids: list[str]`
- `effective_query: str` — original or rewritten query
- `retry_count: int`
- `evidence_ok: bool`

### 2.2 New Nodes (`app/rag/nodes.py`)

**Node 1 — `analyze_query_node`**
- Uses Groq (small prompt) to extract: intent, key_terms, doc_types_hint
- Falls back to heuristics if LLM unavailable
- Output: populates `query_intent`, `key_terms`, `doc_types_hint`, sets `effective_query = query`

**Node 2 — `detect_language_node`**
- Pure Python: count Unicode codepoints in Bengali range U+0980–U+09FF
- If > 20% Bengali chars → `detected_language = "bn"`, else `"en"`
- Zero LLM cost — runs in microseconds
- Overrides or confirms user-provided `language` hint

**Node 3 — `route_ministry_node`**
- Keyword lookup against topic→ministry mapping
- Keys: "labour", "worker", "wage", "education", "school", "health", "hospital", "agriculture", "farm", "environment", "forest", "finance", "budget", "tax"
- Sets `routed_ministry_ids` (empty list = search all ministries)
- Zero LLM cost

**Node 4 — `plan_query_node`**
- Rules-based: sets retrieval `limit` based on intent (factual=5, procedural=8, definitional=10)
- Merges `doc_types_hint` with explicit `filters.type` if provided
- Prepares final retrieval parameters
- Zero LLM cost

**Node 5 — `retrieve_node`** (modified from existing)
- Uses `state["effective_query"]` instead of `state["query"]`
- Applies `routed_ministry_ids` as Qdrant payload filter if non-empty
- Merges with explicit `filters` from SearchRequest

**Node 6 — `rerank_node`** (existing, unchanged)
- BGE cross-encoder scores every (query, chunk) pair
- Trims to `limit`, filters by `RERANKER_MIN_SCORE`

**Node 7 — `validate_evidence_node`** (new)
- Checks: `len(retrieved_docs) == 0` → "rewrite"
- Checks: `top_score < RAG_MIN_EVIDENCE_SCORE` → "rewrite"
- Checks: `retry_count >= 2` → "give_up" (forces generate)
- Otherwise: "ok"
- Sets `evidence_ok`
- Returns routing decision as string

**Node 8 — `rewrite_query_node`** (new)
- LLM call: "Rewrite this query differently to find relevant government policy documents: {query}"
- Increments `retry_count`
- Sets `effective_query` to rewritten query
- Routes back to retrieve_node

**Node 9 — `generate_node`** (modified from existing)
- Uses `effective_query` for context building (not original `query`)
- Unchanged otherwise

**Node 10 — `validate_citations_node`** (new)
- Regex: find all `[N]` patterns in answer
- Verify N is within range of actual sources list
- Remove or replace invalid citation references
- No LLM cost

### 2.3 Graph Wiring (`app/rag/graph.py`)
```python
START → analyze_query → detect_language → route_ministry → plan_query
→ retrieve → rerank → validate_evidence
  ├─ "ok" → generate → validate_citations → END
  ├─ "rewrite" → rewrite_query → retrieve (loop)
  └─ "give_up" → generate → validate_citations → END
```

### 2.4 Prompts (`app/rag/prompts.py`)
- Add `QUERY_ANALYSIS_PROMPT` — structured JSON extraction
- Add `QUERY_REWRITE_PROMPT` — semantic reformulation
- Keep existing `SYSTEM_EN`, `SYSTEM_BN`, `user_prompt`, fallback phrases

**Exit criteria:** Search returns meaningful answers for test queries in both EN and BN. Evidence loop demonstrates rewrite on low-quality queries.

---

## PHASE 3 — Document Ingestion Pipeline

**Goal:** Real government documents from the six ministries are in Qdrant.

### 3.1 Crawler
- `ingest/crawler/crawler.py` — BFS crawl from seed URLs
- `ingest/crawler/robots.py` — respect robots.txt
- `ingest/crawler/ssrf_guard.py` — block RFC-1918 addresses
- `ingest/crawler/rate_limiter.py` — respect crawl-delay
- `ingest/crawler/link_extractor.py` — extract PDF + page links
- Max depth: 3 levels from seed URLs

### 3.2 Ingestion Pipeline
- `ingest/pipeline.py` — PDF → chunks → BGE-M3 embeddings → Qdrant upsert
- `ingest/chunker.py` — overlapping chunks, 512 token max, 64 token overlap
- `ingest/embedder.py` — BGE-M3 batch encoding with CPU-only torch
- `ingest/collection.py` — `ensure_collection()` + payload indexes
- `ingest/metadata.py` — `DocumentIngestionMeta`, `MINISTRY_REGISTRY`, `CRAWL_REGISTRY`

### 3.3 CLI
- `ingest_cli.py setup` — create collection
- `ingest_cli.py ingest --file path.pdf --ministry moe --type policy --title "..."` — single doc
- `ingest_cli.py ingest --manifest docs/manifest.json` — batch from JSON
- `ingest_cli.py stats` — collection statistics
- `ingest_cli.py reset --confirm` — drop and recreate

### 3.4 Admin API (for triggering from UI)
- `POST /api/v1/admin/crawl` — start crawl job (JWT-gated, role=admin)
- `GET /api/v1/admin/crawl/:jobId` — job status
- `POST /api/v1/admin/ingest` — trigger ingestion from crawl results
- Status tracked in PostgreSQL `crawl_jobs` and `ingestion_jobs` tables

**Exit criteria:** Crawl one real ministry site → ingest resulting PDFs → search returns real policy documents with citations.

---

## PHASE 4 — Frontend: Dashboard UI

**Goal:** The dashboard visually matches the reference design, all widgets functional.

### 4.1 DashboardHeader (already built)
- Bangladesh Parliament building SVG (Jatiyo Sangsad Bhaban — Louis Kahn design)
- Animated Bangladesh flag on flagpole
- Shaheed Minar silhouette
- Government emblem (shapla water lily)
- Golden-hour sun ray CSS gradients
- i18n keys resolved: portal.name1, portal.name2, common.welcome, common.guest

### 4.2 SearchSection
- Text input with voice button
- Language toggle: Bengali / English
- Popular search chips
- Submits via `useSearch` mutation

### 4.3 QAPanel
- Shows user question
- Streams or displays answer text
- Numbered source cards with ministry badge, date, document type
- "Open document" link → PDF URL
- "New Search" button
- Loading skeleton while pending

### 4.4 MinistriesSection
- Six ministry cards with icon, name (EN+BN), document count
- "View All" → filter search by ministry

### 4.5 CategorySection
- Document type cards: Acts & Laws, Circulars, Policies, Gazettes
- Click → filter search

### 4.6 BangladeshMap
- SVG map of Bangladesh with 8 divisions
- Click division → filter by geography (future)

### 4.7 RecentDocuments (right panel)
- List of 5 most recently ingested documents
- Title, ministry badge, date
- Sourced from `GET /api/v1/documents?limit=5&sort=created_at`

### 4.8 PortalOverview (right panel)
- Stats: total docs, active ministries, document types
- "Live" badge
- Sourced from `GET /api/v1/stats`

### 4.9 DashboardFooter
- Government branding, privacy policy, terms of use, accessibility
- Language switcher
- Copyright

### 4.10 Sidebar
- Navigation links: Dashboard, Policy Search, Documents, Acts, Circulars, Ministries, Gazettes
- Active state highlighting
- Collapse on mobile

**Exit criteria:** Dashboard renders correctly at all breakpoints. Search works end-to-end. Sources display with correct ministry badges.

---

## PHASE 5 — Admin Panel UI

**Goal:** Admins can manage crawl jobs, ingestion, documents, and view audit logs.

### Sections (existing structure in `pages/Admin/`):
- `IngestionSection` — trigger ingest, view job queue
- `CrawlersSection` — start/stop crawl jobs per ministry
- `DocumentsSection` — list, search, delete documents
- `SourcesSection` — manage crawl seed URLs
- `MinistriesSection` — toggle ministry active status
- `HealthSection` — service health dashboard
- `AuditLogsSection` — view admin actions
- `FailedJobsSection` — retry failed crawl/ingest jobs
- `VersionsSection` — document version history

**Exit criteria:** Admin can log in, start a crawl for one ministry, see it progress, trigger ingestion, verify documents appear in dashboard search.

---

## PHASE 6 — Voice Input

**Goal:** Users can ask questions by speaking (Bengali or English).

### Implementation:
- `useVoiceRecorder.js` — browser MediaRecorder API, streams audio
- Upload WAV/WebM to `POST /api/v1/voice/transcribe` (gateway)
- Gateway proxies to `POST /api/v1/voice/transcribe` on RAG service
- RAG service uses Groq Whisper `whisper-large-v3` for STT
- Returns transcript → auto-fills search input → triggers search
- Visual: microphone button with recording animation

### Language handling:
- Whisper auto-detects Bengali vs English
- Transcript language overrides UI language hint for that search

**Exit criteria:** User clicks mic → speaks in Bengali → transcript appears → search executes.

---

## PHASE 7 — Production Hardening

**Goal:** System is ready for Railway deployment.

### 7.1 Environment Configuration
- All secrets in Railway environment variables (never in code)
- `rag-service/railway.toml`, `gateway/railway.toml`, `frontend/railway.toml` verified

### 7.2 Performance
- BGE-M3 model cached in Railway volume at `/model_cache`
- Qdrant collection persisted in Qdrant Cloud
- Redis TTL tuned for rate-limit windows
- nginx gzip compression for static assets

### 7.3 Monitoring
- Health endpoint at `GET /health` (gateway) → checks postgres, redis, rag-service
- RAG service `GET /api/v1/health` → checks Qdrant connectivity, model status
- Structured pino logs (gateway), structured uvicorn logs (rag-service)

### 7.4 Security Audit
- SSRF guard tested on crawl URLs
- JWT expiry and rotation policy
- CSP headers via nginx
- SQL injection: parameterized queries only
- Prompt injection: XML context boundary + sanitization

**Exit criteria:** Deployed to Railway → all three services healthy → public URL returns portal → search works on live data.

---

## Dependency Map

```
Phase 0 (docs) — no code dependencies
Phase 1 (infra) — Docker + schema
Phase 2 (RAG pipeline) — depends on Phase 1 (Qdrant collection exists)
Phase 3 (ingestion) — depends on Phase 2 (embedder loaded)
Phase 4 (dashboard UI) — depends on Phase 2 (search works with seed data)
Phase 5 (admin UI) — depends on Phase 3 (crawl/ingest jobs exist)
Phase 6 (voice) — depends on Phase 4 (search input exists)
Phase 7 (production) — depends on all previous phases
```

---

## Current Status (as of Phase 0 completion)

| Component | Status |
|---|---|
| Docker Compose | ✅ All 5 services boot |
| PostgreSQL schema | ✅ Applied |
| Qdrant collection | ⚠️ Created only after rag-service first boot |
| Sample seed data | ⚠️ Seeder written but not yet wired to lifespan |
| RAG pipeline | ⚠️ 3-node (Phase 2 replaces this) |
| Frontend dashboard | ⚠️ Renders, i18n fixed, header SVG redesigned |
| Admin panel | ⚠️ Routes exist, UI shells in place |
| Crawler | ✅ Code complete, not yet triggered |
| Real data in Qdrant | ❌ Empty (only sample seed data) |
| Voice input | ❌ Not started |
| Railway deployment | ❌ Local only |
