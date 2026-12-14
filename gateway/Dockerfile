FROM node:20-alpine
WORKDIR /app

# Install production deps only
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts

# Copy application source
COPY src/ ./src/

# Run as non-root
RUN addgroup -S npip && adduser -S npip -G npip \
    && chown -R npip:npip /app
USER npip

EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:4000/health || exit 1

CMD ["node", "src/index.js"]
