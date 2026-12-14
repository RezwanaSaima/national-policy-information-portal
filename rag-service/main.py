from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.api.routes import health, search, voice, admin

_REQUEST_TIMEOUT_S = 55.0

logging.basicConfig(
    level=settings.LOG_LEVEL.upper(),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Stage 1 — BGE-M3 bi-encoder (query embedding for hybrid retrieval)
    logger.info("Warming up BGE-M3 embedding model…")
    from app.retrieval.embeddings import get_embedder
    get_embedder()
    logger.info("BGE-M3 embedding model ready.")

    # Stage 2 — BGE cross-encoder reranker (optional; falls back to passthrough if not cached)
    logger.info("Warming up BGE reranker model…")
    from app.retrieval.reranker import get_reranker, BGEReranker
    reranker = get_reranker()
    if isinstance(reranker, BGEReranker):
        logger.info("BGE reranker ready.")
    else:
        logger.warning("BGE reranker unavailable — using passthrough (retrieval scores only).")

    # Stage 3 — Ensure Qdrant collection exists; seed sample data if empty
    logger.info("Checking Qdrant collection…")
    try:
        from app.seed.seeder import seed_if_empty
        seeded = await seed_if_empty()
        if seeded:
            logger.info("Seeded %d sample policy chunks into Qdrant.", seeded)
        else:
            logger.info("Qdrant collection already populated — skipping seed.")
    except Exception as exc:
        logger.warning("Qdrant seed check failed (%s) — continuing without seed data.", exc)

    # Stage 4 — Compile LangGraph once (builds the state machine)
    from app.rag.graph import get_rag_graph
    get_rag_graph()
    logger.info("RAG graph compiled.")

    yield
    logger.info("RAG service shutting down.")


app = FastAPI(
    title="NPIP RAG Service",
    description="Retrieval-Augmented Generation for Bangladesh government policy documents.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def timeout_middleware(request: Request, call_next):
    if request.url.path.startswith("/api/v1/search"):
        try:
            return await asyncio.wait_for(call_next(request), timeout=_REQUEST_TIMEOUT_S)
        except asyncio.TimeoutError:
            logger.error("Search request timed out after %.0fs", _REQUEST_TIMEOUT_S)
            return JSONResponse(
                status_code=504,
                content={"error": {"code": "TIMEOUT", "message": "Search timed out. Please try again."}},
            )
    return await call_next(request)

app.include_router(health.router,  prefix="/api/v1/health", tags=["health"])
app.include_router(search.router,  prefix="/api/v1",        tags=["search"])
app.include_router(voice.router,   prefix="/api/v1",        tags=["voice"])
app.include_router(admin.router,   prefix="/api/v1",        tags=["admin"])


@app.get("/", include_in_schema=False)
async def root():
    return {"service": "rag-service", "version": "1.0.0", "environment": settings.ENVIRONMENT}
