# Root-context variant (used when building from repo root).
# The service-level Dockerfile is at frontend/Dockerfile (preferred for Railway).
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json ./
COPY shared/       ./shared/
COPY frontend/package.json ./frontend/
RUN npm install -w frontend

COPY frontend/ ./frontend/
WORKDIR /app/frontend
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=builder /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
RUN rm -f /etc/nginx/conf.d/default.conf
EXPOSE 80
ENV GATEWAY_URL=http://gateway:4000
CMD ["nginx", "-g", "daemon off;"]
