#!/bin/bash
# Deploy the prebuilt Dream Space (Next.js) to /www/wwwroot/lgj/space.
# Build locally with `python scripts/build-space.py`; upload the two tarballs to /root first:
#   scp .tmp/lgj-next-final.tgz .tmp/lgj-public.tgz root@SERVER:/root/
# Then: bash scripts/deploy-space.sh
set -e
SPACE=/www/wwwroot/lgj/space
mkdir -p "$SPACE/.next" "$SPACE/public"
tar -xzf /root/lgj-next-final.tgz -C "$SPACE/.next"
tar -xzf /root/lgj-public.tgz -C "$SPACE/public"
# Next.js needs next.config.ts (basePath /dream) at runtime.
# Source deployment keeps these in $SPACE (rsync the repo's space/ dir without node_modules/.next once).
# If missing, copy from the repo checkout path given as $1.
if [ -n "${1:-}" ] && [ -f "$1/next.config.ts" ]; then
  cp "$1/next.config.ts" "$1/package.json" "$SPACE/"
fi
pm2 restart lgj-frontend --update-env >/dev/null 2>&1 || {
  echo "lgj-frontend not running; start with: bash deploy/pm2.sh"
  exit 1
}
sleep 3
curl -sS -o /dev/null -w 'local /dream => %{http_code}\n' --max-time 20 http://127.0.0.1:3003/dream
