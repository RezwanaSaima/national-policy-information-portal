FROM python:3.11-slim
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends wget \
    && rm -rf /var/lib/apt/lists/*

# BuildKit cache mount keeps pip's download cache between builds.
COPY requirements.txt ./
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

COPY main.py   ./
COPY app/      ./app/
COPY ingest/   ./ingest/
COPY workers/  ./workers/

ENV HF_HOME=/model_cache
ENV TRANSFORMERS_CACHE=/model_cache

RUN addgroup --system npip && adduser --system --ingroup npip npip \
    && chown -R npip:npip /app \
    && mkdir -p /model_cache && chown npip:npip /model_cache
USER npip

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=120s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8000/api/v1/health || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
