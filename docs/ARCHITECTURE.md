# 架构 · ARCHITECTURE

> 一个域名，两个前端，三个进程。本文说明 `liguijiang.com` 的请求如何到达各个服务，以及哪些东西应该放在哪里。

## 1. 总览

```text
                    ┌─────────────────────────────────────────────┐
                    │              Nginx (443, SSL)               │
                    │   /                         → static (root)   │
                    │   /api/                     → 127.0.0.1:8010 │
                    │   /dream                    → 127.0.0.1:3003 │
                    │   /dream/api/               → 127.0.0.1:8001 │
                    │   /dream/uploads/           → 127.0.0.1:8001 │
                    │   /dream/admin/             → 127.0.0.1:8001 │
                    │   /dream/images/            → alias (space)  │
                    │   /dream/skyline-express/   → alias (space)  │
                    │   /dream/_next/static/      → 127.0.0.1:3003 │
                    │   /lgj/, /lsl/              → static sites   │
                    │   /yxl, /yxl/*              → 301 /dream     │
                    └───────────────┬───────────────┬─────────────┘
                                    │               │
                ┌───────────────────▼──┐     ┌──────▼────────────────────┐
                │ DreamAI              │     │ Dream Space               │
                │ /  static web/       │     │ Next.js 3003 (basePath /dream)
                │ /api/ FastAPI 8010   │     │ FastAPI 8001 (/dream/api) │
                │ systemd dreamai-web  │     │ MySQL Dream-LGJ           │
                └──────────────────────┘     └───────────────────────────┘
```

| 进程 | 端口 | 托管 | cwd / 入口 |
| --- | --- | --- | --- |
| DreamAI FastAPI | `127.0.0.1:8010` | systemd `dreamai-web`（2 workers） | `/www/wwwroot/liguijiang.com` · `app.main:app` |
| LGJ backend | `0.0.0.0:8001` | PM2 `lgj-backend` | `/www/wwwroot/lgj/backend` · `/www/wwwroot/lgj/venv/bin/python -m uvicorn app.main:app` |
| LGJ frontend | `127.0.0.1:3003` | PM2 `lgj-frontend` | `/www/wwwroot/lgj/space` · `next start -p 3003 -H 127.0.0.1` |

静态目录与配置：

- `/www/wwwroot/liguijiang.com/web` → `liguijiang.com/`（DreamAI 前端）
- `/www/wwwroot/liguijiang.com/{lgj,lsl}` → `/lgj/`、`/lsl/`
- `/www/wwwroot/liguijiang.com/{app,deploy,data,.env,.venv}` → DreamAI 后端
- `/www/wwwroot/lgj/space` → Dream Space 构建产物 + `public/`
- `/www/wwwroot/lgj/backend` → Dream Space FastAPI + `admin/dist` + `uploads`
- `/www/wwwroot/lgj/venv` → Dream Space 后端 Python 依赖
- Nginx vhost：`/www/server/panel/vhost/nginx/liguijiang.com.conf`（仓库快照 `deploy/nginx/liguijiang.com.conf`）

## 2. 路由分流（Nginx 关键规则）

`/` 是 DreamAI；`/dream` 是 Dream Space。冲突点在于，两边原本都叫 `/api/`，所以：

| 路径 | 去向 | 说明 |
| --- | --- | --- |
| `/`、`/docs.html`、`/download.html`、`/changelog.html`、`/assets/` | 根静态目录 | DreamAI 前端 |
| `/api/` | `127.0.0.1:8010` | DreamAI 的 SSE / 会话 / owner 接口（关闭代理缓冲） |
| `/dream`、`/dream/…` | `127.0.0.1:3003` | Dream Space 页面（响应 `Cache-Control: no-store`） |
| `/dream/api/music`、`/dream/api/uapis` | `127.0.0.1:3003` | Next.js Route Handlers（歌单 / 工具代理） |
| `/dream/api/` | `127.0.0.1:8001/api/` | Dream Space FastAPI |
| `/dream/uploads/` | `127.0.0.1:8001/uploads/` | 运行时上传（后台图片 / 留言头像） |
| `/dream/admin/` | `127.0.0.1:8001/admin/` | 管理后台静态包 |
| `/dream/images/`、`/dream/videos/` | `alias` 到 `space/public/` | 站点图集 / 视频，Nginx 直供 |
| `/dream/skyline-express/play/` | `alias` 到 `space/public/…/play/` | Skyline 3D 体验 + `gzip_static` + 长缓存 |
| `/dream/_next/static/` | `127.0.0.1:3003` | Next 哈希静态资源，`immutable` |
| `/lgj/`、`/lsl/` | 静态目录 | 备赛站 / 工具站（保留独立 CSP） |
| `/yxl`、`/yxl/*` | `301 → /dream` | 旧地址跳转（YXL 已备份并下线） |

> **为什么要保留两个 API 前缀**：DreamAI 与 Dream Space 的接口不共享数据，`/api/` 与 `/dream/api/` 物理隔离最省心；Dream Space 前端 `siteConfig.apiBaseUrl = "/dream"`，所以所有请求自然落在 `/dream/api/…`。

## 3. Dream Space 请求链路

1. 浏览器加载 `https://liguijiang.com/dream`：Next.js（3003）服务端渲染首页；`app/page.tsx` 在服务器内部访问 `http://127.0.0.1:8001/api/{posts/count,chatters/count,albums}` 获取统计，再输出 HTML。
2. 客户端组件挂在 `/dream` 下，通过 `fetch("/dream/api/…")` 访问 FastAPI（同源，无 CORS）。
3. 图片：`/dream/images/...`（仓库内）由 Nginx alias；上传图 `/dream/uploads/...` 走 FastAPI 静态目录，Nginx 长缓存。
4. 首页/文章/留言等写操作：后台登录 `/dream/admin/`（Vue 包，已把 API 前缀改写为 `/dream/api`），图片上传由 FastAPI 保存到 `uploads/` 并返回 `/dream/uploads/…` URL。
5. `app/feed/route.ts` 生成 RSS 时本地请求 `127.0.0.1:8001` 的文章接口；`app/api/music/route.ts` 处理音乐歌单（当前歌单留空，页面显示占位）。

### 数据表（MySQL `Dream-LGJ`）

`post`（6 篇）、`category`（4 类）、`tag` / `post_tag`、`comment`、`chatter`（8 条）、`chatter_comment`、`album`（3 个）、`photo`（14 张）、`message`（4 条）、`notice_message`（1 条）、`bookmark_category` / `bookmark_site`、`project`、`friend_link`、`site_config`（4 项）、`user`（1）、`visitor`、`photo_admin_session`。

由 SQLModel 在 `app/models/` 定义、`init_db()` 建表；`backend/seed_dream.py` 负责内容种子（会清空这些内容表后重灌）。

## 4. DreamAI 根站

- 前端：`web/index.html`（单页应用：欢迎屏 + 对话 + 设置 + 会话列表），`web/assets/{css,js,img,vendor}`。
- 后端：`ai/app/`（FastAPI 8010，OpenAI 兼容 provider 适配、SSE 流式、owner 认证/额度）。
- systemd：`dreamai-web.service`（`deploy/dreamai-web.service` 模板，部署时渲染为用户 `www` + 实际路径）。
- 根站对个人空间的接入：顶部栏「个人空间」按钮、首屏 `DREAM SPACE` CTA、侧边栏「个人空间」链接，均指向 `/dream`；相关样式在 `web/assets/css/dream-space.css`。

## 5. 与 YXL 的关系

- `/yxl` 原站（Next.js 3001 + FastAPI 8000 + wish 3002 + MySQL `Dream-Space`）已于 **2026-12-20** 完整备份后从服务器删除，旧地址 301 到 `/dream`。
- 当前 Dream Space 是重新以 Dream 为主题的独立站点（新仓库目录 `space/` + `backend/` + 新数据库 `Dream-LGJ`）；没有复用 YXL 的个人照片、留言或数据库。
- 原 YXL 快照与恢复手册在私有仓库 `Li-Guijiang/YXL` 的 `backup/full-site-2026-12-20` 分支，见 `docs/BACKUP-YXL.md`。

## 6. 安全与缓存要点

- 页面 HTML 全部 `no-store`；`/dream/_next/static` 哈希资源 `immutable`；图集 7 天；Skyline play 7 天（带 `?v=` 版本号）。
- CSP 分别按站点配置（Dream Space 需要 `'unsafe-inline'` 内联样式与 Next 水合脚本；Skyline iframe 单独 CSP `frame-ancestors 'self'`）。
- `/dream/admin/` 有独立 CSP 与 `X-Frame-Options: DENY`；管理后台鉴权由 FastAPI（bcrypt + session token）负责。
- 密钥只存在服务器：`/www/wwwroot/lgj/backend/.env`、`/www/wwwroot/liguijiang.com/.env`，本仓库只有 `.env.example`。
