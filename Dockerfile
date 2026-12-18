# syntax=docker/dockerfile:1
FROM node:24-bookworm AS builder
WORKDIR /app
ENV PUBLIC_COMMIT_SHA=a9085f0c826092600f5eabefacfac4e97ef7f2d9
# Build the upstream project with its lockfile. Only the Space overrides are copied below.
RUN curl -fsSL --retry 4 "https://codeload.github.com/huggingface/chat-ui/tar.gz/${PUBLIC_COMMIT_SHA}" -o /tmp/source.tar.gz \
 && echo '5c478a17905d7e71f9ea1dfd5a01743602da0e9d4e29d5b3f59c5c9067949b5e  /tmp/source.tar.gz' | sha256sum -c - \
 && tar -xzf /tmp/source.tar.gz --strip-components=1 && rm /tmp/source.tar.gz
RUN MONGOMS_DISABLE_POSTINSTALL=1 HUSKY=0 npm ci --no-fund --no-audit
COPY .env PRIVACY.md ./
COPY src/ ./src/
COPY static/ ./static/
RUN npm run build

FROM mongo:7.0-jammy AS mongo
FROM node:24-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libcurl4 libgomp1 ca-certificates \
 && rm -rf /var/lib/apt/lists/* && mkdir -p /data/db && chown node:node /data/db
COPY --from=mongo /usr/bin/mongod /usr/local/bin/mongod
COPY --from=builder /app/build ./build
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.env /app/package.json /app/server.js ./
COPY entrypoint.sh ./
ENV PORT=7860 HOST=0.0.0.0 BODY_SIZE_LIMIT=15728640 \
    MONGODB_URL=mongodb://127.0.0.1:27017 NODE_ENV=production \
    PUBLIC_COMMIT_SHA=a9085f0c826092600f5eabefacfac4e97ef7f2d9
USER node
EXPOSE 7860
CMD ["/bin/sh", "/app/entrypoint.sh"]
