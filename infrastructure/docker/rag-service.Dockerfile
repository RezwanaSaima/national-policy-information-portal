# syntax=docker/dockerfile:1
# Root-context variant (used when building from repo root).
# The service-level Dockerfile is at rag-service/Dockerfile (preferred for Railway).
FROM python:3.11-slim
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends wget \
    && rm -rf /var/lib/apt/lists/*

COPY rag-service/requirements.txt ./
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

COPY rag-service/main.py   ./
COPY rag-service/app/      ./app/
COPY rag-service/ingest/   ./ingest/
COPY rag-service/workers/  ./workers/

ENV HF_HOME=/model_cache
ENV TRANSFORMERS_CACHE=/model_cache

RUN addgroup --system npip && adduser --system --ingroup npip npip \
    && chown -R npip:npip /app \
    && mkdir -p /model_cache && chown npip:npip /model_cache
USER npip

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=3 \
    CMD wget -qO- http://localhost:8000/api/v1/health || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
