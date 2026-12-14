# Root-context variant (used when building from repo root).
# The service-level Dockerfile is at gateway/Dockerfile (preferred for Railway).
FROM node:20-alpine
WORKDIR /app

COPY gateway/package.json ./
RUN npm install --omit=dev --ignore-scripts

COPY gateway/src/ ./src/

RUN addgroup -S npip && adduser -S npip -G npip \
    && chown -R npip:npip /app
USER npip

EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost:4000/health || exit 1

CMD ["node", "src/index.js"]
