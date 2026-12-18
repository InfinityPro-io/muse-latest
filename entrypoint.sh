#!/bin/sh
set -eu
: "${OPENAI_API_KEY:?Set the inference key as a Space secret}"
# Do not let upstream alias the relay-only key into unrelated Hub requests.
export HF_TOKEN=""
export PUBLIC_VERSION="$(node -p "require('./package.json').version")"
export ORIGIN="https://${SPACE_HOST:-townbox-glimmer-free.hf.space}"
export PUBLIC_ORIGIN="$ORIGIN"
# Never pass the chat credential to the database.
env -u OPENAI_API_KEY mongod --bind_ip 127.0.0.1 --dbpath /data/db --wiredTigerCacheSizeGB 0.5 \
  --logpath /tmp/mongod.log --fork --quiet
exec node --env-file=/app/.env --dns-result-order=ipv4first /app/server.js
