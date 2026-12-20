# Dream 专属站点 · Frontend

Next.js 16 + React 19 + Tailwind CSS 4 + framer-motion personal site, served at the **root** of `https://liguijiang.com` (no `basePath`). Its layout, colors, dynamic video wallpapers, music player, Live2D widget and components are restored from the original YXL design; the owner information is Dream's own.

## Quick start

```bash
npm ci
npm run dev              # http://localhost:3000/
```

The backend is expected at `http://127.0.0.1:8001` for server-side stats, feed and music routes; in production Nginx routes `/api/` → `:8001`, `/uploads/` → `:8001`, `/admin/` → `:8001`. `siteConfig.apiBaseUrl = ""` → client requests `/api/...` same-origin.

**DreamAI** is served at `/ai/` from `web/` (with `/ai/api/` → 8010). The home banner and navbar `Dream AI` button link to `/ai/`.

## Build

Use the repo-level UTF-8-safe script (handles Google Fonts network gap and restores `app/layout.tsx` byte-for-byte):

```bash
cd ..
python scripts/build-space.py
# -> space/.nextbuild-root-<ts>/ + .tmp/root-next.tgz
```

Or plain `NEXT_DIST_DIR=.nextbuild-custom npm run build` if the build machine can reach Google Fonts.

**Important** for production runtime: `next.config.ts` (no basePath; rewrites for dev) must be present in the deployed `space/` directory.

## Routes

`/` home · `/posts` `/posts/[slug]` · `/moments` · `/messages` · `/novel` · `/bookmark` · `/projects` · `/friends` · `/photowall` · `/academy` · `/skyline-express` (+ `/skyline-express/play/` iframe) · `/timeline` · `/music` · `/about` · `/developer` · `/garden` · `/feed` · `/robots.txt` · `/sitemap.xml`.

## Dream theming notes

- `siteConfig.ts` — title `Dream · 专属站点`, `apiBaseUrl: ""`, restored theme colors & `videos/bg1–3`, music playlist `17943739323`, DreamAI URL `/ai/`.
- `data/developer.ts` — Dream profile, projects, `gameProject` = DreamAI; `data/posts.ts`, `chatters.ts`, `moments.ts`, `photos.ts`, `albums.ts` are Dream fallback/demo content.
- `public/images/dream/avatar-dream.jpg` — **image 3 (chibi anime avatar)**, used for site avatar, developer avatar (also copied to `images/developer/avatar-real.jpg` & `avatar-moe.jpg`), messages, about & announcement; no real-photo avatar remains.
- `public/live2d/` — restored original Live2D models (213.9 MB); `public/videos/` — bg1–bg8; `public/images/academy/` — 3DGS; `public/images/dream/` — DreamAI/Skyline/avatar; `public/skyline-express/` — 3D experience.
- Skyline Express keeps its original author credit ("1:1 原作 · Qiuzizhao") and the Three.js MIT notice inside the player HTML. `SkylineExperience.tsx` links to `/skyline-express/play/`.
- Admin console is `/admin/` (backend-provided); frontend photo-admin login calls `/api/photo-admin/*`.

## Deploy

See [../docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md). Current production build ID is produced by `scripts/build-space.py`; Nginx long-caches `/_next/static/` and image/video/live2d aliases; pages are `no-store`.
