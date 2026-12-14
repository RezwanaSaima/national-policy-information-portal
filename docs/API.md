# NPIP API Reference

All API routes are served by the **gateway** (Fastify, port 4000).
The gateway forwards search and voice requests to the **rag-service** (FastAPI, port 8000) over the internal network.

Base URL (production): `https://your-gateway.railway.app`  
Base URL (development): `http://localhost:4000`

In the frontend, all calls go through nginx at `/api/*`, which proxies to the gateway — no direct gateway URL is needed in the React app.

---

## Authentication

The admin panel uses **JWT Bearer tokens**.

```
Authorization: Bearer <token>
```

Tokens are obtained via `POST /api/v1/auth/login` and expire after 8 hours.

Public endpoints (`/health`, `/api/v1/search`, `/api/v1/voice/transcribe`, `/api/v1/ministries`, `/api/v1/documents`, `/api/v1/stats`) require no authentication.

---

## Rate Limits

| Endpoint pattern | Limit |
|---|---|
| All endpoints (global) | 100 requests / minute |
| `POST /api/v1/search` | 20 requests / minute |
| `POST /api/v1/auth/login` | 10 requests / minute |

Exceeded limits return `429 Too Many Requests` with a `Retry-After` header.

---

## Health

### `GET /health`

Gateway liveness check. Returns `200` when the service is up.

**Response `200`:**
```json
{
  "status": "ok",
  "service": "gateway",
  "timestamp": "2024-11-01T08:00:00.000Z",
  "uptime": 3600.5
}
```

---

### `GET /api/v1/health` *(via rag-service)*

Checks gateway reachability and Qdrant connectivity.

**Response `200` (healthy):**
```json
{
  "status": "ok",
  "service": "rag-service",
  "version": "1.0.0",
  "checks": {
    "qdrant": "ok",
    "collection": "ok"
  }
}
```

**Response `200` (degraded — Qdrant unreachable):**
```json
{
  "status": "degraded",
  "checks": {
    "qdrant": "unavailable",
    "collection": "unknown"
  }
}
```

---

## Auth

### `POST /api/v1/auth/login`

Admin login. Returns a signed JWT for use in protected admin endpoints.

**Request body:**
```json
{
  "username": "admin",
  "password": "your-admin-password"
}
```

**Response `200`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 28800
}
```

**Response `401`:**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid credentials."
  }
}
```

---

## Search (RAG Q&A)

### `POST /api/v1/search`

Policy Q&A via the full agentic RAG pipeline. The pipeline:
1. Detects language (EN/BN)
2. Analyses query intent
3. Routes to relevant ministry
4. Retrieves hybrid dense+sparse vectors from Qdrant
5. Reranks with BGE cross-encoder
6. Validates evidence quality
7. Generates grounded answer via Groq Llama 3.1
8. Validates citations

**Request body:**
```json
{
  "q": "What is the minimum wage for garment workers?",
  "language": "en",
  "filters": {
    "type": "circular",
    "ministryId": "mle",
    "dateFrom": "2020-01-01",
    "dateTo": "2024-12-31"
  },
  "limit": 5,
  "offset": 0
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `q` | string | yes | Query (1–512 chars) |
| `language` | `"en"` \| `"bn"` \| `"both"` | no | Query/response language (default: `"both"`) |
| `filters.type` | string | no | Document type filter: `act`, `circular`, `policy`, `gazette`, `rule`, `order` |
| `filters.ministryId` | string | no | Ministry ID filter (e.g. `"mle"`, `"mof"`) |
| `filters.dateFrom` | date string | no | Lower bound `YYYY-MM-DD` |
| `filters.dateTo` | date string | no | Upper bound `YYYY-MM-DD` |
| `limit` | integer | no | Sources to return (1–20, default: 5) |
| `offset` | integer | no | Pagination offset (default: 0) |

**Response `200`:**
```json
{
  "query": "What is the minimum wage for garment workers?",
  "answer": "According to the Bangladesh Gazette (October 2023), the minimum wage for garment workers in Grade 7 is BDT 12,500 per month...",
  "key_points": [
    "Grade 7 (unskilled): BDT 12,500/month",
    "Grade 1 (senior operator): BDT 19,900/month",
    "Effective from 1 December 2023"
  ],
  "sources": [
    {
      "id": "a3f8c1d2-...",
      "title": "Bangladesh Gazette — Garment Wage Board Notification 2023",
      "titleBn": "বাংলাদেশ গেজেট — পোশাক মজুরি বোর্ড বিজ্ঞপ্তি ২০২৩",
      "excerpt": "The Wage Board recommends a minimum monthly wage of BDT 12,500...",
      "section": "Schedule II — Grade-wise Wage Structure",
      "page": 4,
      "chunkIndex": 12,
      "relevance": 0.94,
      "ministry": "Ministry of Labour & Employment",
      "ministryId": "mle",
      "type": "gazette",
      "date": "2023-10-20",
      "fileUrl": "https://mole.gov.bd/..."
    }
  ],
  "follow_ups": [
    "When was the last wage increase for garment workers?",
    "What are the overtime rules for RMG workers?"
  ],
  "evidence_status": "sufficient",
  "total": 3,
  "took": 2840.5
}
```

`evidence_status` values: `"sufficient"` | `"partial"` | `"insufficient"`

**Response `503`** (RAG service unavailable):
```json
{
  "error": {
    "code": "RAG_UNAVAILABLE",
    "message": "The search service is temporarily unavailable. Please try again shortly."
  }
}
```

---

### `GET /api/v1/search`

Same as `POST` but via query parameters (useful for direct browser testing).

```
GET /api/v1/search?q=minimum+wage&language=en&limit=5&ministry=mle
```

---

## Voice

### `POST /api/v1/voice/transcribe`

Transcribes an audio recording to text using Groq Whisper. The frontend uses this for voice policy search.

**Request:** `multipart/form-data` with field `audio` (WebM/MP3/WAV, max 25 MB).

```bash
curl -X POST /api/v1/voice/transcribe \
  -F "audio=@recording.webm"
```

**Response `200`:**
```json
{
  "transcript": "What is the minimum wage for garment workers in Bangladesh?"
}
```

**Response `422`** (unsupported format or file too large):
```json
{
  "detail": "Unsupported audio format. Supported: webm, mp3, wav, m4a, ogg."
}
```

---

## Ministries

### `GET /api/v1/ministries`

Returns metadata for all indexed ministries.

**Response `200`:**
```json
{
  "ministries": [
    {
      "id": "mle",
      "name": "Ministry of Labour & Employment",
      "nameBn": "শ্রম ও কর্মসংস্থান মন্ত্রণালয়",
      "acronym": "MLE",
      "documentCount": 142,
      "categories": ["circular", "act", "policy", "rule"]
    }
  ]
}
```

---

## Documents

### `GET /api/v1/documents`

Browse documents with optional filters.

**Query parameters:**

| Parameter | Type | Description |
|---|---|---|
| `ministry` | string | Ministry ID (`mle`, `mof`, …) |
| `type` | string | Document type |
| `language` | `en` \| `bn` | Language filter |
| `q` | string | Full-text search on title |
| `dateFrom` | date | Lower bound `YYYY-MM-DD` |
| `dateTo` | date | Upper bound `YYYY-MM-DD` |
| `limit` | integer | Results per page (1–100, default 20) |
| `offset` | integer | Pagination offset |

**Response `200`:**
```json
{
  "documents": [
    {
      "id": "doc-001",
      "title": "National Budget 2024-25 at a Glance",
      "titleBn": "জাতীয় বাজেট ২০২৪-২৫ একনজরে",
      "type": "policy",
      "ministry": "Ministry of Finance",
      "ministryId": "mof",
      "language": "EN",
      "date": "2024-06-06",
      "fileUrl": "https://mof.portal.gov.bd/..."
    }
  ],
  "total": 48,
  "limit": 20,
  "offset": 0
}
```

---

## Statistics

### `GET /api/v1/stats`

Portal-wide statistics.

**Response `200`:**
```json
{
  "total_documents": 312,
  "total_chunks": 18540,
  "ministries": 6,
  "groq_configured": true,
  "qdrant_status": "ok",
  "collection": "npip_policies"
}
```

---

## Admin (protected)

All `/api/v1/admin/*` routes require `Authorization: Bearer <token>`.

### `POST /api/v1/admin/ingest`

Trigger a document ingestion job (if background workers are configured).

### `GET /api/v1/admin/audit`

Retrieve audit log entries.

### `GET /api/v1/admin/stats`

Extended statistics including model info and ingestion history.

---

## Error format

All errors follow a consistent envelope:

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Retry after 60s.",
    "requestId": "01932abc-..."
  }
}
```

Common error codes:

| Code | HTTP status | Meaning |
|---|---|---|
| `UNAUTHORIZED` | 401 | Invalid credentials |
| `FORBIDDEN` | 403 | Valid token but insufficient role |
| `NOT_FOUND` | 404 | Route or resource not found |
| `VALIDATION_ERROR` | 422 | Request body fails schema |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `RAG_UNAVAILABLE` | 503 | RAG service unreachable |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
