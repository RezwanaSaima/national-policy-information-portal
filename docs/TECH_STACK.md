# National Policy Information Portal — Technology Stack

## Frontend

| Technology | Version | Role | Notes |
|---|---|---|---|
| React | 18 | UI framework | Functional components, hooks |
| Vite | 5 | Build tool + dev server | Fast HMR, ESM-native |
| JavaScript / JSX | ES2022 | Language | TypeScript is **prohibited** |
| Tailwind CSS | 3 | Utility-first styling | Custom colors: navy, bd-green, bd-red, gold |
| shadcn/ui | latest | Component library | Built on Radix UI primitives |
| Radix UI | latest | Headless UI primitives | Dialog, Tabs, Toast, Tooltip, Slot |
| Motion | 11 | Animation | Framer Motion v11 rebranded |
| Lucide React | 0.454 | Icon set | Government-neutral iconography |
| Zustand | 5 | Global state | 3 stores: ui, auth, toast |
| React Router | 6 | Client-side routing | SPA, two routes: `/`, `/admin/*` |
| TanStack Query | 5 | Server state / mutations | `useMutation` for search |
| i18next | 23 | i18n framework | EN + BN only |
| react-i18next | 15 | React bindings | `defaultNS: 'common'` |
| vaul | 0.9 | Drawer component | Mobile navigation |
| react-hook-form | 7 | Form management | Admin forms |
| zod | 4 | Schema validation | Form schemas |

**Prohibited on frontend:** TypeScript · .ts/.tsx · Next.js · Redux · Material UI · Ant Design · Bootstrap · Chakra UI

---

## API Gateway

| Technology | Version | Role | Notes |
|---|---|---|---|
| Node.js | ≥ 20 | Runtime | ESM modules |
| Fastify | 4 | HTTP framework | Not Express — faster, schema-first |
| @fastify/jwt | 8 | Authentication | HS256, shared secret with RAG service |
| @fastify/cors | 9 | CORS | Allowlist: frontend origin(s) |
| @fastify/helmet | 11 | Security headers | CSP delegated to nginx |
| @fastify/rate-limit | 9 | Rate limiting | 100/min global, 20/min on `/search` |
| @fastify/compress | 6 | Response compression | gzip/br |
| @fastify/sensible | 5 | HTTP error helpers | `app.httpErrors.*` |
| postgres | 3 | PostgreSQL driver | sql-template-tag DSL |
| ioredis | 6 | Redis client | Rate-limit counters, session cache |
| pino-pretty | 13 | Dev logging | Pretty-print in development |

---

## RAG Service

| Technology | Version | Role | Notes |
|---|---|---|---|
| Python | 3.11 | Runtime | |
| FastAPI | 0.115+ | HTTP framework | OpenAPI docs at `/docs` |
| uvicorn | 0.30+ | ASGI server | `--workers 1` (model is singleton) |
| pydantic-settings | 2 | Config management | Reads `.env`, env vars |
| LangGraph | 0.2+ | Agent orchestration | StateGraph, conditional edges |
| LangChain | 0.3+ | LLM abstraction | Prompt building, messages |
| langchain-groq | 0.2+ | Groq integration | `ChatGroq` async |
| FlagEmbedding | 1.2.5+ | Embeddings + reranking | BGE-M3 + BGE-Reranker-v2-m3 |
| qdrant-client | 1.11+ | Vector DB client | Async, hybrid RRF queries |
| PyJWT | 2 | JWT verification | Admin endpoint auth |
| pypdf | 4 | PDF parsing | Text extraction |
| PyMuPDF (fitz) | 1.24+ | PDF parsing | Fast, handles scanned docs |
| python-docx | 1.1+ | DOCX parsing | Word documents |
| openpyxl | 3.1+ | XLSX parsing | Excel files |
| beautifulsoup4 | 4.12+ | HTML parsing | Crawler link extraction |
| trafilatura | 1.12+ | Text extraction | Clean text from ministry HTML |
| lxml | 5.2+ | XML/HTML backend | Fast bs4 parser |
| httpx | 0.27+ | Async HTTP | Used in crawler |

---

## Models

| Model | Source | Size | Role |
|---|---|---|---|
| BAAI/bge-m3 | HuggingFace | ~2.3 GB | Dense + sparse embeddings (query & ingest) |
| BAAI/bge-reranker-v2-m3 | HuggingFace | ~1.1 GB | Cross-encoder reranking |
| llama-3.1-70b-versatile | Groq (remote) | — | Answer generation (EN + BN) |
| whisper-large-v3 | Groq (remote) | — | Voice input transcription |

Both BGE models are multilingual and tested on Bengali. They are downloaded once and cached at `/model_cache` (Docker volume / Railway volume).

---

## Databases

| Database | Purpose | Where |
|---|---|---|
| PostgreSQL 16 | Metadata: ministries, documents, users, conversations, audit | Railway plugin |
| Redis 7 | Rate-limit counters, session cache | Railway plugin |
| Qdrant | Vector store: one collection with metadata filters | Qdrant Cloud |

---

## Infrastructure

| Tool | Role |
|---|---|
| Docker | Local development containers |
| Docker Compose | Orchestrate all 5 local services |
| nginx | Serve React SPA + proxy `/api/` to gateway |
| Railway | Cloud deployment target |
| NIXPACKS | Railway build system (auto-detects Node.js / Python) |

---

## Design Libraries

| Tool | Role |
|---|---|
| Tailwind CSS | All layout, spacing, color, typography |
| shadcn/ui | Pre-built accessible components (Button, Card, Dialog, etc.) |
| CSS custom properties | Design tokens (--background, --border, --radius, etc.) |
| CSS gradients + backdrop-blur | Glassmorphism panels |
| CSS conic-gradient | Sunray background effects |
| SVG | Government emblem, parliament building, flag, Shaheed Minar |

---

## What is Intentionally NOT Used

| Category | Rejected Options | Reason |
|---|---|---|
| Frontend framework | Next.js, Remix | Not needed; SPA is sufficient |
| Type system | TypeScript | Project requirement: JS only |
| UI library | MUI, Ant Design, Chakra, Bootstrap | Design constraint |
| State | Redux, Context API (for global state) | Zustand is simpler |
| LLM | OpenAI GPT, Google Gemini | Project requirement: Groq only |
| Vector DB | Pinecone, Weaviate, ChromaDB | Project requirement: Qdrant only |
| One collection per ministry | Multiple Qdrant collections | Project requirement: single collection with filters |
| AI branding | Robot icons, brain icons, sparkles | Government portal — prohibited |
