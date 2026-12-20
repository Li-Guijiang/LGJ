#!/bin/bash
# Deploy the prebuilt Dream Space（梦境空间） (Next.js at root) to /www/wwwroot/lgj/space.
# Build locally: python scripts/build-space.py  → .tmp/root-next.tgz + .tmp/root-public-add.tar.gz (assets, when changed)
# Upload to /root/ then run this script on the server.
set -e
SPACE=/www/wwwroot/lgj/space
mkdir -p "$SPACE/.next" "$SPACE/public"
tar -xzf /root/root-next.tgz -C "$SPACE/.next"
if [ -f /root/root-public-add.tar.gz ]; then tar -xzf /root/root-public-add.tar.gz -C "$SPACE/public"; fi
# next.config.ts / package.json must be present for `next start` (basePath none, root deployment).
if [ -n "${1:-}" ] && [ -f "$1/next.config.ts" ]; then
  cp "$1/next.config.ts" "$1/package.json" "$SPACE/"
fi
pm2 restart lgj-frontend --update-env >/dev/null 2>&1 || {
  echo "lgj-frontend not running; start with: bash deploy/pm2.sh"
  exit 1
}
sleep 3
curl -sS -o /dev/null -w 'local / => %{http_code}\n' --max-time 20 http://127.0.0.1:3003/
