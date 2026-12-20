# Dream Space · 梦境空间 · Frontend

Next.js 16 + React 19 + Tailwind CSS 4 + framer-motion personal site, served at the **root** of `https://liguijiang.com` (no `basePath`). Layout, colors, dynamic video wallpapers, music player and components are restored from the original YXL design; the owner information, brand and content are Dream's own.

## Brand / name policy

- Public brand: **Dream Space · 梦境空间** (site title, navbar logo, welcome screen, footer, posts, project names, DB `site_config`).
- Public owner name: **Dream** / **@LiGuijiang** (profile card, about, AI, messages). **Li Guijiang's real name `李贵江` only appears on the `/developer` profile page** (`data/developer.ts` → `name`; that is the developer-info exception).
- Site avatar: `public/images/dream/avatar-dream.jpg` — image 3 (white-haired chibi anime), also copied over `images/developer/avatar-real.jpg` & `avatar-moe.jpg`. No real-photo avatar remains.
- **Live2D mascot removed** (user request): `components/widgets/Live2D.tsx` & `public/live2d/` (213.9 MB) deleted; nothing loads `/live2d/*` now.
- Academy page heading is simply **3D 学院场景**.

## DreamAI prominence

1. **Home hero (`components/home/DeveloperSpotlight.tsx`)** — first viewport: dark DreamAI product card with icon, badge, tagline, quick prompt chips and a quick-ask form. Typing & sending opens the floating widget with that prompt; "打开完整 DreamAI" links `/ai/`.
2. **Floating DreamAI widget (`components/widgets/DreamAIFloating.tsx`, mounted in `app/layout.tsx`)** — bottom-right launcher on every page. Opens a 400×640 chat panel that streams from `POST /ai/api/chat` (SSE), with quick suggestions, new-chat, error bubbles and a link to the full `/ai/`. Launcher is compact icon-only below `sm`. Event API: `window.dispatchEvent(new CustomEvent("dreamai:open", { detail: { prompt } }))`.
3. **Navbar** — `Dream AI` pill is a solid sky→cyan→indigo gradient CTA (mobile menu item too), linking `/ai/`.
4. DreamAI pages/API remain at `/ai/` & `/ai/api/` (relocated in v1.1); the full-app download/docs pages are still root static.

`components/home/ProfileCard.tsx` shows `Dream` + `@LiGuijiang`; `siteConfig.ts` has `authorName: "Dream"`, `englishName: "LiGuijiang"`, `title: "Dream Space · 梦境空间"`, `bio: "这里是 Dream 的 Dream Space（梦境空间）…"`, `apiBaseUrl: ""`.

## Quick start

```bash
npm ci
npm run dev              # http://localhost:3000/
```

Backend expected at `http://127.0.0.1:8001`: `/api/` (personal API), `/uploads/`, `/admin/` in production via Nginx; `siteConfig.apiBaseUrl = ""` → same-origin `/api/...`. DreamAI API via `/ai/api/` → 8010.

## Build / deploy

Repo-level UTF-8-safe build (temporarily removes Google Font imports & restores `app/layout.tsx` byte-for-byte):

```bash
cd ..
python scripts/build-space.py
# -> space/.nextbuild-root-<ts>/ + .tmp/root-next.tgz
```

`next.config.ts` (no basePath; dev rewrites) must be present in the deployed `space/` directory. Nginx config: `deploy/nginx/liguijiang.com.conf` (no `/live2d/` location any more). Details: [`../docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md).

## Routes

`/` · `/posts` `/posts/[slug]` · `/moments` · `/messages` · `/novel` · `/bookmark` · `/projects` · `/friends` · `/photowall` · `/academy` (`3D 学院场景`) · `/skyline-express` (+ `/skyline-express/play/`) · `/timeline` · `/music` · `/about` · `/developer` · `/garden` · `/feed` · `/robots.txt` · `/sitemap.xml`.

## Notes

- Skyline Express keeps the original author credit ("1:1 原作 · Qiuzizhao") & Three.js MIT notice.
- Admin console is `/admin/` and photo-wall admin uses the modal; both admin accounts are now **LGJ** (password only as bcrypt hashes in server `.env` / DB).
- `data/*.ts` are fallback/demo content aligned with the seeded MySQL content (`scripts/seed-space.py`).
