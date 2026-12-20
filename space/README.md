# Dream Space · Frontend

Next.js 16 + React 19 + Tailwind CSS 4 + framer-motion personal site, served at `https://liguijiang.com/dream` (basePath `/dream`).

## Quick start

```bash
npm ci
npm run dev              # http://localhost:3000/dream
```

The backend is expected at `http://127.0.0.1:8001` for server-side stats, feed and music routes; in production Nginx routes `/dream/api/` → `:8001`. `siteConfig.apiBaseUrl = "/dream"` means all client calls are same-origin `/dream/api/…`.

## Build

Use the repo-level UTF-8-safe script (handles Google Fonts network gap and restores `app/layout.tsx`):

```bash
cd ..
python scripts/build-space.py
# -> space/.nextbuild-lgj-final-<ts>/ + .tmp/lgj-next-final.tgz
```

Or plain `NEXT_DIST_DIR=.nextbuild-custom npm run build` if the build machine can reach Google Fonts.

**Important** for production runtime: `next.config.ts` (with `basePath: "/dream"`, `assetPrefix: "/dream"`) must be present in the deployed `space/` directory — `next start` reads it to mount `/dream`.

## Routes

`/` home · `/posts` `/posts/[slug]` · `/moments` · `/messages` · `/novel` · `/bookmark` · `/projects` · `/friends` · `/photowall` · `/academy` · `/skyline-express` (+ `/play` iframe) · `/timeline` · `/music` · `/about` · `/developer` · `/garden` · `/feed` · `/robots.txt` · `/sitemap.xml`.

## Dream theming notes

- `siteConfig.ts` — title, author, avatar, theme colors, GitHub links, ICP.
- `data/developer.ts` — Dream profile & projects; `data/posts.ts`, `chatters.ts`, `moments.ts`, `photos.ts`, `albums.ts` are fallback/demo content used only when the API fails.
- `public/images/dream/` — DreamAI / Skyline / avatar assets; `public/images/academy/` — 3DGS scene; `public/skyline-express/` — the 3D experience (HTML, music, textures).
- All `/yxl` paths were rewritten to `/dream`; old YXL data, live2d widget and her photos are not included.
- Skyline Express retains its original author credit ("1:1 原作 · Qiuzizhao") and the Three.js MIT notice inside the player HTML.
- Admin console is served from the backend at `/dream/admin/`; frontend links to it from the developer/about pages where relevant.

## Deploy

See [../docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md). Current production BUILD_ID is printed by `scripts/build-space.py`; Nginx long-caches `/dream/_next/static/`, pages are `no-store`.
