#!/bin/bash
# Recreate the two LGJ PM2 processes (Dream Space（梦境空间） frontend + backend).
# Run on the server as root. Root DreamAI runs as systemd `dreamai-web` (port 8010).
set -e

# --- Dream Space（梦境空间） backend: FastAPI on 127.0.0.1:8001 ---
pm2 delete lgj-backend >/dev/null 2>&1 || true
pm2 start /www/wwwroot/lgj/venv/bin/python \
  --name lgj-backend --cwd /www/wwwroot/lgj/backend \
  -- -m uvicorn app.main:app --host 0.0.0.0 --port 8001

# --- Dream Space（梦境空间） frontend: Next.js on 127.0.0.1:3003 ---
pm2 delete lgj-frontend >/dev/null 2>&1 || true
pm2 start /www/wwwroot/lgj/space/node_modules/.bin/next \
  --name lgj-frontend --cwd /www/wwwroot/lgj/space \
  -- start -p 3003 -H 127.0.0.1

pm2 save
pm2 list
