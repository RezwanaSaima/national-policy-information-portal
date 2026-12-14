# Contributing to NPIP

Thank you for your interest in contributing to the National Policy Information Portal.

## Before you start

- Read the [README](README.md) to understand the system architecture.
- Check [open issues](../../issues) to see if your idea is already tracked.
- For significant changes, open an issue first to discuss the approach before writing code.

## Development setup

Follow the **Local Development** section in the README.

## Language rules (non-negotiable)

The frontend is **JavaScript only**. These are hard constraints:

| Prohibited | Use instead |
|---|---|
| TypeScript, `.ts`, `.tsx` | Plain JavaScript `.js`, `.jsx` |
| Next.js | Vite + React Router |
| Redux | Zustand |
| Material UI / Ant Design / Bootstrap / Chakra UI | Tailwind CSS + Radix UI |
| OpenAI | Groq |
| Pinecone | Qdrant |
| Multiple Qdrant collections | Single `npip_policies` collection with metadata filters |

Pull requests that introduce prohibited dependencies will not be merged.

## Code style

**Frontend (JavaScript):**
- No TypeScript, no type annotations, no JSDoc types
- Functional components with hooks only — no class components
- Tailwind utility classes — no CSS Modules, no styled-components
- `import { X } from '@/...'` path aliases (configured in `jsconfig.json`)
- No default export functions with anonymous names — always named

**Python (RAG service):**
- Python 3.11+
- `from __future__ import annotations` at the top of every file
- Pydantic v2 for all data models
- `logging` module — never `print()` in application code (CLI tools are fine)
- `async/await` for all I/O in route handlers

**Node.js (Gateway):**
- ESM modules (`"type": "module"` in `package.json`)
- Fastify schema validation on every route — never accept unvalidated input
- Structured logging via Pino (use `app.log`, not `console.log`)

## Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(search): add date range filter to policy search
fix(voice): handle microphone permission denial gracefully
docs(api): document /api/v1/search response schema
refactor(gateway): extract rag-client into separate module
```

Scopes: `frontend` · `gateway` · `rag` · `ingest` · `docs` · `docker` · `ci`

## Pull request checklist

- [ ] `npm run build` succeeds in `frontend/`
- [ ] No `.ts` or `.tsx` files introduced
- [ ] No prohibited npm/pip packages added
- [ ] No secrets or API keys committed
- [ ] Environment variables documented in the relevant `.env.example`
- [ ] New API endpoints documented in `docs/API.md`
- [ ] New ministry configs documented in `docs/MINISTRY_CONFIG.md`

## Adding a ministry

See [docs/MINISTRY_CONFIG.md](docs/MINISTRY_CONFIG.md) for the step-by-step guide.

## Ingesting documents

See [docs/INGESTION.md](docs/INGESTION.md) for the ingestion guide.

## Reporting security issues

Do not open a public issue for security vulnerabilities. Email the maintainers directly with details. We aim to respond within 48 hours.
