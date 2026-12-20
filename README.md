# National Policy Information Portal (NPIP)

A multilingual government policy search portal for Bangladesh, powered by agentic RAG (Retrieval-Augmented Generation). Citizens and officials can ask questions in English or Bengali and receive grounded answers with citations from official government documents.

```
Ask: "What is the minimum wage for garment workers in Bangladesh?"
      ↓
Retrieves relevant circulars from the Ministry of Labour & Employment
      ↓
Returns a cited answer in the user's language with source documents
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│           React SPA (Vite · Tailwind · Zustand)         │
│     English + Bengali  ·  Voice input  ·  Dark mode     │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────┐
│          API Gateway  (Fastify · Node.js 20)            │
│   JWT auth · rate-limit · audit logging · /api/v1/*     │
└──────────┬──────────────────────────────────────────────┘
           │ private network
           ▼
┌─────────────────────────────────────────────────────────┐
│        RAG Service  (FastAPI · LangGraph · Python 3.11) │
│                                                         │
│  10-node agentic pipeline:                              │
│  Language detect → Query analyse → Ministry route →     │
│  Hybrid retrieve (BGE-M3) → Rerank (BGE cross-encoder)  │
│  → Evidence validate → Generate (Groq Llama 3) →        │
│  Citation validate → Format                             │
│                                                         │
│  Vector store: Qdrant (single collection, metadata RRF) │
└─────────────────────────────────────────────────────────┘
```

**Persisted data:**
- **Qdrant** — policy document chunks (dense + sparse hybrid vectors)
- **PostgreSQL** — document metadata, audit logs, user sessions
- **Redis** — rate-limit counters, session cache

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 · Vite 5 · Tailwind CSS 3 · Zustand · TanStack Query · Motion |
| Gateway | Node.js 20 · Fastify 4 · @fastify/jwt · @fastify/cors · postgres · ioredis |
| RAG Service | Python 3.11 · FastAPI · LangGraph · LangChain · Groq (Llama 3.1) |
| Embeddings | BAAI/bge-m3 (multilingual dense + sparse, 1024-dim) |
| Reranker | BAAI/bge-reranker-v2-m3 (cross-encoder) |
| Vector DB | Qdrant (single `npip_policies` collection) |
| i18n | i18next · Bengali (বাংলা) + English |
| Voice | Web Speech API → Groq Whisper transcription |
| Deployment | Hostinger VPS · Docker Compose ([deploy/hostinger](deploy/hostinger/docker-compose.yml)) · nginx |

**Hard constraints (never violate):**
- Frontend: JavaScript only — TypeScript, `.ts`, `.tsx` are prohibited
- LLM: Groq only — never OpenAI or Gemini
- Vector DB: Qdrant only — never Pinecone
- One Qdrant collection (`npip_policies`) — never one collection per ministry

---

## Covered Ministries

| ID | Ministry |
|---|---|
| `mle` | Ministry of Labour & Employment |
| `moe` | Ministry of Education |
| `moef` | Ministry of Environment, Forest & Climate Change |
| `moa` | Ministry of Agriculture |
| `mohfw` | Ministry of Health & Family Welfare |
| `mof` | Ministry of Finance |

Document types indexed: `act` · `circular` · `policy` · `gazette` · `rule` · `order`

---

## Local Development

### Prerequisites

- Node.js ≥ 20
- Python 3.11
- Docker (for Qdrant, PostgreSQL, Redis) **or** external service URLs

### 1. Clone and install

```bash
git clone https://github.com/your-org/national-policy-information-portal.git
cd national-policy-information-portal

# Root workspace (shared package)
npm install
```

### 2. Configure environment

```bash
# Gateway
cp gateway/.env.example gateway/.env
# Edit: JWT_SECRET, DATABASE_URL, REDIS_URL

# RAG service
cp rag-service/.env.example rag-service/.env
# Edit: GROQ_API_KEY, JWT_SECRET, QDRANT_URL
```

### 3. Start dependencies

```bash
docker compose up -d postgres redis qdrant
```

### 4. Start services

```bash
# Terminal 1 — Gateway (port 4000)
cd gateway
npm install
npm run dev

# Terminal 2 — RAG service (port 8000)
cd rag-service
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload

# Terminal 3 — Frontend (port 3000)
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Ingest documents (optional for full search)

```bash
cd rag-service

# Create Qdrant collection
python ingest_cli.py setup

# Ingest a single PDF
python ingest_cli.py ingest \
  --file path/to/circular.pdf \
  --ministry mof \
  --type circular \
  --title "Budget Circular 2024" \
  --date 2024-06-01

# Ingest many documents via manifest
python ingest_cli.py ingest --manifest docs/manifest.json

# Check stats
python ingest_cli.py stats
```

See [docs/INGESTION.md](docs/INGESTION.md) for the full ingestion guide.

---

## Production Deployment (Railway)

NPIP deploys as **three independent Railway services** from this monorepo.

### Services

| Service | Root Directory | Port | Notes |
|---|---|---|---|
| Frontend | `frontend/` | 80 | React SPA + nginx reverse proxy |
| Gateway | `gateway/` | 4000 | Node.js API gateway |
| RAG Service | `rag-service/` | 8000 | Python RAG pipeline |

### Step-by-step Railway setup

**1. Create a Railway project.**

**2. Add three services from GitHub** (connect the same repo three times):

```
Service "frontend"    → Root Directory: frontend/
Service "gateway"     → Root Directory: gateway/
Service "rag-service" → Root Directory: rag-service/
```

Each service reads its own `railway.toml` automatically.

**3. Add Railway plugins** to the project:
- PostgreSQL — copy `DATABASE_URL` into `gateway` service variables
- Redis — copy `REDIS_URL` into `gateway` service variables

**4. For Qdrant** — use [Qdrant Cloud](https://cloud.qdrant.io) (free tier: 1 GB ≈ 50 000 chunks):
- Create a cluster, copy the URL and API key into `rag-service` variables.

**5. Set environment variables** per service:

**gateway:**
```
NODE_ENV=production
PORT=4000
JWT_SECRET=<openssl rand -hex 32>
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<strong password>
GROQ_API_KEY=<your Groq key>
RAG_SERVICE_URL=http://rag-service.railway.internal:8000
DATABASE_URL=<Railway PostgreSQL URL>
REDIS_URL=<Railway Redis URL>
CORS_ORIGINS=https://your-frontend.railway.app
```

**rag-service:**
```
ENVIRONMENT=production
PORT=8000
GROQ_API_KEY=<same Groq key>
JWT_SECRET=<same JWT_SECRET as gateway>
QDRANT_URL=<Qdrant Cloud cluster URL>
QDRANT_API_KEY=<Qdrant Cloud API key>
QDRANT_COLLECTION_NAME=npip_policies
ALLOWED_ORIGINS=https://your-frontend.railway.app
HF_HOME=/model_cache
TRANSFORMERS_CACHE=/model_cache
```

**frontend:**
```
GATEWAY_URL=http://gateway.railway.internal:4000
```

**6. Mount a Railway volume** on `rag-service` at `/model_cache` to cache the BGE-M3 model weights (~4.5 GB). Without this, the model re-downloads on every cold start.

**7. Deploy all three services.** First deploy of `rag-service` takes 10–15 minutes (BGE-M3 download). Subsequent deploys are fast.

**8. Set `CORS_ORIGINS`** on gateway and `ALLOWED_ORIGINS` on rag-service to your final `frontend` public URL.

**9. Ingest documents** via the CLI against your production Qdrant cluster:
```bash
QDRANT_URL=https://your-cluster.qdrant.io QDRANT_API_KEY=... \
  python rag-service/ingest_cli.py setup

python rag-service/ingest_cli.py ingest --manifest rag-service/docs/manifest.json
```

### Private networking

Railway services in the same project communicate over private networking — traffic never leaves Railway's internal network:

```
frontend  →  nginx proxy  →  gateway.railway.internal:4000
gateway   →  fetch        →  rag-service.railway.internal:8000
```

### Health checks

| Service | Endpoint | Timeout |
|---|---|---|
| frontend | `GET /` | 60 s |
| gateway | `GET /health` | 300 s |
| rag-service | `GET /api/v1/health` | 600 s (BGE-M3 warmup) |

---

## Repository Structure

```
national-policy-information-portal/
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── pages/              # Route-level components
│   │   ├── components/         # Shared UI components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API client layer
│   │   ├── store/              # Zustand stores
│   │   └── i18n/               # EN + BN translations
│   ├── Dockerfile
│   ├── nginx.conf.template
│   └── railway.toml
├── gateway/                    # Node.js API gateway
│   ├── src/
│   │   ├── routes/             # Fastify route plugins
│   │   └── lib/                # DB, Redis, RAG client
│   ├── Dockerfile
│   └── railway.toml
├── rag-service/                # Python RAG pipeline
│   ├── app/
│   │   ├── api/routes/         # FastAPI route handlers
│   │   ├── core/               # Config, settings
│   │   ├── models/             # Pydantic schemas
│   │   ├── rag/                # LangGraph pipeline
│   │   └── retrieval/          # Embeddings, reranker, vector store
│   ├── ingest/                 # Document processing + Qdrant upsert
│   ├── workers/                # Background job workers
│   ├── ingest_cli.py           # CLI: setup / ingest / stats / reset
│   ├── Dockerfile
│   └── railway.toml
├── shared/                     # Shared TypeScript types (JS-compatible)
├── docs/                       # Architecture and developer guides
├── docker-compose.yml          # Local dev: Postgres + Redis + Qdrant
├── .env.example                # Root env template (Docker Compose)
└── railway.toml                # Monorepo deployment instructions
```

---

## API Reference

See [docs/API.md](docs/API.md) for the full REST API reference.

**Key endpoints:**

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Gateway health |
| `POST` | `/api/v1/auth/login` | Admin login (returns JWT) |
| `POST` | `/api/v1/search` | Policy Q&A (RAG search) |
| `POST` | `/api/v1/voice/transcribe` | Audio → text transcription |
| `GET` | `/api/v1/ministries` | List ministries |
| `GET` | `/api/v1/documents` | Browse documents |
| `GET` | `/api/v1/stats` | Portal statistics |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

[MIT](LICENSE) — see LICENSE file.

Government policy documents indexed by NPIP remain the property of the Government of the People's Republic of Bangladesh and are subject to their respective terms of use.
