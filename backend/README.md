# Dream Space（梦境空间） Backend

FastAPI + SQLModel + MySQL backend for the Dream Space（梦境空间） at [liguijiang.com](https://liguijiang.com).

## What is here

```text
backend/
├── app/
│   ├── main.py              # FastAPI app, mounts /uploads & /admin, /api/health
│   ├── api/                 # posts, categories, chatters, albums, messages, visitors,
│   │                        # site_config, upload, photo_admin, notice_messages, …
│   ├── models/              # SQLModel tables (post, album, photo, chatter, message, …)
│   ├── services/            # query/business layer
│   ├── schemas/             # Pydantic schemas
│   ├── utils/               # auth, photo-admin session helpers
│   ├── config.py            # .env driven settings
│   └── database.py          # engine + init_db()
├── admin/                   # Vue 3 admin console source + prebuilt dist
│   └── dist/                # already patched to /admin and /api
├── uploads/                 # runtime uploads (empty in repo; served at /uploads/)
├── seed_dream.py            # Dream content seed (posts / chatters / albums / messages / config)
├── requirements.txt
└── .env.example
```

## Setup

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # DATABASE_URL, SECRET_KEY, PHOTO_ADMIN_PASSWORD_HASH, CORS_ORIGINS
```

Create a MySQL database `Dream-LGJ` (utf8mb4), then:

```bash
PYTHONPATH=. python ../scripts/init-db.py    # SQLModel.metadata.create_all (imports app.models first!)
PYTHONPATH=. python seed_dream.py            # resets content tables and re-seeds Dream content
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

> `init_db()` alone only creates tables after the models are imported (`import app.models`); the helper script does this for you.

## API quick reference

All routes below are proxied at `https://liguijiang.com/api/…`:

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | `{"status":"ok"}` |
| GET | `/api/posts?status=published` / `/api/posts/count` / `/api/posts/{slug}` | blog posts |
| GET | `/api/categories`, `/api/tags` | taxonomy |
| GET | `/api/chatters?status=published` / `/api/chatters/count` | short updates |
| GET | `/api/albums` / `/api/albums/{id}/photos` | photo wall |
| GET / POST | `/api/messages` | guestbook (moderated) |
| GET / POST | `/api/notice-messages` | developer announcement guestbook |
| GET | `/api/site-config` | site title / description / ICP |
| GET | `/api/visitors` / stats | visitor analytics |
| POST | `/api/photo-admin/login` etc. | album admin (bcrypt + session token) |
| POST | `/api/upload` | image upload → `/uploads/…` |
| GET | `/api/dashboard/*` | admin dashboard |

The Vue admin at `/admin/` uses the same `/api` prefix. `/admin/` login (`/api/auth/login`) validates the `user` table (`username=LGJ`, bcrypt hash seeded by `seed_dream.py`). The photo-wall admin modal (`/api/photo-admin/login`) uses `PHOTO_ADMIN_USERNAME` (currently `LGJ`) + `PHOTO_ADMIN_PASSWORD_HASH` in `.env`; active sessions live in `photo_admin_session`.

## Notes

- Old YXL seed files and uploads are **not** in this directory; only `seed_dream.py` (Dream content) is kept. Data from the old site is in the private `Li-Guijiang/YXL` backup repo.
- API routes, DB tables, and seed content are all under MIT except bundled third-party admin assets (their own licenses apply).
- Do not commit `.env`, `uploads/*`, or any personal data.
