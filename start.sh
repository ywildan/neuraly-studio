#!/usr/bin/env bash
# Jalankan Neuraly Studio. Env rahasia dibaca dari .env.local (tidak masuk repo).
set -a
[ -f "$(dirname "$0")/.env.local" ] && . "$(dirname "$0")/.env.local"
set +a
cd "$(dirname "$0")"
exec node server.js
