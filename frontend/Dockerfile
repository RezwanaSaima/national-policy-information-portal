# ── Stage 1: build ───────────────────────────────────────────────
# Build context must be the REPO ROOT (not frontend/) because
# this is an npm workspaces monorepo — @npip/shared lives at root/shared/.
FROM node:20-alpine AS builder
WORKDIR /app

# Copy workspace manifests first for better layer caching
COPY package.json ./
COPY shared/       ./shared/

# Copy frontend package.json and install workspace dependencies
COPY frontend/package.json ./frontend/
RUN npm install -w frontend

# Copy full frontend source and build
COPY frontend/ ./frontend/
WORKDIR /app/frontend
RUN npm run build

# ── Stage 2: serve ───────────────────────────────────────────────
FROM nginx:1.27-alpine

COPY --from=builder /app/frontend/dist          /usr/share/nginx/html
COPY frontend/nginx.conf.template /etc/nginx/templates/default.conf.template

RUN rm -f /etc/nginx/conf.d/default.conf

EXPOSE 80

# Provide at runtime:
#   Docker Compose : GATEWAY_URL=http://gateway:4000
#   Railway        : GATEWAY_URL=http://gateway.railway.internal:4000
ENV GATEWAY_URL=http://gateway:4000

CMD ["nginx", "-g", "daemon off;"]
