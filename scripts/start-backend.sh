#!/bin/bash
# Dream Space backend bootstrap on the server (assumes /www/wwwroot/lgj/backend + venv exist).
set -e
cd /www/wwwroot/lgj/backend

# 1) schema (all SQLModel tables)
PYTHONPATH=/www/wwwroot/lgj/backend /www/wwwroot/lgj/venv/bin/python -c \
  "import app.models; from app.database import init_db; init_db()"

# 2) seed Dream content (idempotent: resets content tables)
PYTHONPATH=/www/wwwroot/lgj/backend /www/wwwroot/lgj/venv/bin/python seed_dream.py

# 3) run
pm2 delete lgj-backend >/dev/null 2>&1 || true
pm2 start /www/wwwroot/lgj/venv/bin/python --name lgj-backend --cwd /www/wwwroot/lgj/backend \
  -- -m uvicorn app.main:app --host 0.0.0.0 --port 8001
pm2 save
