#!/usr/bin/env bash
# Auto-deploy: tarik kode terbaru dari GitHub, build frontend bila berubah,
# restart hanya bila build sukses. Data di data/ tidak disentuh (gitignored).
set -u
cd "$(dirname "$0")"
LOG="deploy.log"
exec >>"$LOG" 2>&1
echo "=== deploy $(date -Is) ==="
if [ -f .deploy.lock ]; then echo "deploy lain berjalan, lewati"; exit 0; fi
touch .deploy.lock
trap 'rm -f .deploy.lock' EXIT
OLD=$(git rev-parse HEAD 2>/dev/null || echo none)
git fetch origin main || { echo "git fetch gagal"; exit 1; }
NEW=$(git rev-parse origin/main)
if [ "$OLD" = "$NEW" ]; then echo "sudah terbaru $NEW"; exit 0; fi
git reset --hard origin/main || { echo "git reset gagal"; exit 1; }
if git diff --name-only "$OLD" "$NEW" 2>/dev/null | grep -q '^web/'; then
  echo "web/ berubah, build frontend..."
  (cd web && npm ci --no-audit --no-fund && npm run build) || { echo "build gagal, versi lama tetap jalan"; git reset --hard "$OLD"; exit 1; }
  cp web/dist/index.html public/app.html
fi
node --check server.js || { echo "server.js tidak valid, batal restart"; git reset --hard "$OLD"; exit 1; }
echo "restart ke $NEW"
systemctl --user restart neuraly-studio.service || { pkill -f 'node server.js' || true; sleep 1; setsid nohup bash start.sh > server.log 2>&1 < /dev/null & }
sleep 2
curl -s -m 5 http://127.0.0.1:3210/api/health; echo
echo "=== deploy selesai $NEW ==="
