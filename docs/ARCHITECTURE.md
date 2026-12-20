# 架构 · ARCHITECTURE

> 一个域名，两套应用：根路径 `/` 是恢复原版视觉的 **Dream Space · 梦境空间**（内含首页 DreamAI 主视觉 + 全站 DreamAI 悬浮窗）；`/ai` 是同域的 DreamAI。本文说明请求怎么走、东西放在哪。

## 1. 总览

```text
                           https://liguijiang.com
                                    │
                      ┌─────────────┴──────────────┐
                      │            Nginx            │
                      └──────┬──────────────┬──────┘
                             │              │
   /  /posts /projects ...   │              │   /ai/  /ai/api/  /assets/  /docs.html
                             ▼              │              ▼
   ┌────────────────────────────────┐       │   ┌──────────────────────────────┐
   │ Dream Space · Next.js 16          │       │   │ DreamAI · /ai/              │
   │ 127.0.0.1:3003 · 无 basePath    │       │   │ web/ai/index.html + assets   │
   │ /api/ → 127.0.0.1:8001          │       │   │ /ai/api/ → 127.0.0.1:8010    │
   │ /uploads/ /admin/ → 8001        │       │   │ systemd dreamai-web          │
   └────────────────────────────────┘       │   └──────────────────────────────┘
              │                             │
              ├── /images/ /videos/ → alias space/public/
              ├── /skyline-express/... → alias space/public/skyline-express/
              ├── /lgj/, /lsl/ → 静态 sites
              ├── /api/ → 8001（Dream Space（梦境空间） FastAPI）
              ├── /ai/api/ → 8010（DreamAI FastAPI）
              ├── /dream, /dream/* → 301 /
              ├── /yxl, /yxl/* → 127.0.0.1:3001（杨小丽原站 Next，basePath=/yxl）
              ├── /yxl/api/ → 8000 · /yxl/uploads/ → 8000 · /yxl/admin/ → 8000
              └── /yxl/wish/ → 3002 · /yxl/{images,videos,live2d,skyline-express}/ → YXL public
```

| 进程 | 端口 | 托管 | cwd / 入口 |
| --- | --- | --- | --- |
| Dream Space（梦境空间）（Next.js 16） | `127.0.0.1:3003` | PM2 `lgj-frontend` | `/www/wwwroot/lgj/space` · `next start -p 3003` |
| Dream Space（梦境空间） API（FastAPI） | `0.0.0.0:8001` | PM2 `lgj-backend` | `/www/wwwroot/lgj/backend` · `python -m uvicorn app.main:app` |
| DreamAI（FastAPI） | `127.0.0.1:8010` | systemd `dreamai-web` | `/www/wwwroot/liguijiang.com` · `app.main:app`（2 workers） |
| **YXL 原站（Next.js 16）** | `127.0.0.1:3001` | PM2 `yxl-frontend` | `/www/wwwroot/yxl/Kirameku` · `next start -p 3001 -H 127.0.0.1` |
| **YXL 原站 API（FastAPI）** | `0.0.0.0:8000` | PM2 `yxl-backend` | `/www/wwwroot/yxl/Kirameku-backend` · `uvicorn app.main:app` |
| **YXL wish（Node）** | `0.0.0.0:3002` | PM2 `yxl-wish` | `/www/wwwroot/yxl/wish`（`PORT=3002 BASE_PATH=/yxl/wish DATA_DIR=…/wish/data`） |

## 2. 路由表

| 路径 | 去向 | 说明 |
| --- | --- | --- |
| `/`、`/posts`、`/moments`、`/photowall`、`/projects`、`/developer`、`/about`、`/academy`、`/skyline-express`、`/messages`、`/timeline`、`/music`、`/novel`、`/bookmark`、`/friends`、`/garden`、`/feed`、`/robots.txt`、`/sitemap.xml` | Next.js 3003 | 个人站页面（根路径、无 basePath） |
| `/api/music`、`/api/uapis` | Next.js 3003 | Next Route Handlers（歌单、工具代理） |
| `/api/` | FastAPI 8001 | 个人站 API：文章 / 说说 / 相册 / 留言 / 配置 / 访客 / 照片墙管理 / 上传 |
| `/uploads/` | FastAPI 8001 | 运行时上传（图片） |
| `/admin/` | FastAPI 8001 | Vue 管理后台（`backend/admin/dist`，路径与 API 前缀已改为 `/admin`、`/api`） |
| `/images/`、`/videos/` | alias `space/public/` | 图集 / 原版动态壁纸（`/live2d/` 已删除） |
| `/skyline-express/play/` | alias `space/public/skyline-express/play/` | 3D 体验（`gzip_static`、7 天缓存、`frame-ancestors 'self'`） |
| `/skyline-express/` | alias `space/public/skyline-express/` | 封面 / 贴图 / 配乐 |
| `/_next/static/` | Next.js 3003 | 哈希静态资源，`immutable` 长缓存 |
| `/ai/`、`/ai/index.html` | 静态 `web/ai/` | DreamAI 页面（资源 `/assets/…` 仍在根静态目录） |
| `/ai/api/` | FastAPI 8010 `/api/` | DreamAI SSE / 会话 / 配置（关闭代理缓冲） |
| `/assets/`、`/downloads/`、`/docs.html`、`/download.html`、`/changelog.html`、`/offline.html`、`/manifest.webmanifest`、`/sw.js` | 静态 `web/` | DreamAI 静态资源与说明页 |
| `/lgj/`、`/lsl/` | 静态 `sites/` | 备赛站 / 刷题工具与实验平台（独立 CSP） |
| `/index.html` | 301 → `/ai/` | 旧 DreamAI 入口 |
| `/dream`、`/dream/*` | 301 → `/`（保留 query） | 上一版个人空间子路径旧链接 |
| `/yxl`、`/yxl/*` | Next.js 3001（YXL 原站，basePath `/yxl`） | **杨小丽原站已于 2026-12-20 晚恢复**（文章 / 说说 / 照片墙 / 留言 / 学院 / 音乐 / wish / 原后台） |
| `/yxl/api/music`、`/yxl/api/uapis` | YXL Next 3001 | YXL 自有 Route Handlers |
| `/yxl/api/` | FastAPI 8000 | YXL 原后端（DB `Dream-Space`） |
| `/yxl/uploads/`、`/yxl/admin/` | FastAPI 8000 | YXL 上传文件 / 原 Vue 后台 |
| `/yxl/wish/` | Node 3002 | wish 许愿站（`BASE_PATH=/yxl/wish`） |
| `/yxl/images/`（部分）、`/yxl/videos/`、`/yxl/live2d/`、`/yxl/skyline-express/` | YXL Next 3001 / alias `www/wwwroot/yxl/Kirameku/public/` | YXL 原素材（含她的照片、Live2D、Skyline） |

> 要点：**两个 API 前缀物理隔离**：`/api` 归个人站（8001），`/ai/api` 归 DreamAI（8010）。`/assets` 归 DreamAI 静态，个人站用 `/_next/static`，互不冲突。

## 3. 个人站请求链路

1. 浏览器访问 `/`：Next.js（3003）服务端渲染；`app/page.tsx` 在服务器内部请求 `http://127.0.0.1:8001/api/{posts/count,chatters/count,albums}` 得到统计。
2. 客户端组件通过同源 `/api/…`（`siteConfig.apiBaseUrl = ""`）访问 FastAPI 8001。
3. 图片 `/images/...` 由 Nginx 直供 `space/public/images/`；上传图 `/uploads/...` 由 Nginx 反代到 8001（FastAPI 静态目录）。
4. 后台 `/admin/` 是 Vue 包；登录调用 `/api/auth/login`（`user` 表，`username=LGJ`，bcrypt 哈希由 `seed_dream.py` 写入，JWT 由 `SECRET_KEY` 签名）；**照片墙管理员弹窗**另走 `/api/photo-admin/login`（`PHOTO_ADMIN_USERNAME=LGJ` + `PHOTO_ADMIN_PASSWORD_HASH`，session 表 `photo_admin_session`）。两处管理员账号现统一为 **`LGJ`**；密码只以 bcrypt 哈希存储。
5. `/feed` 是 Next Route Handler，服务端用 `127.0.0.1:8001` 拉文章生成 RSS；`/api/music` 走 Next，内部请求后端歌单接口（原歌单 `17943739323`）。
6. SSE 无关个人站；DreamAI 的流式接口走 `/ai/api/chat`。

### 数据表（MySQL `Dream-LGJ`）

`post`（6）、`category`（4）、`tag` / `post_tag`、`comment`、`chatter`（8）、`chatter_comment`、`album`（3）、`photo`（14）、`message`（4）、`notice_message`（1）、`bookmark_category` / `bookmark_site`、`project`、`friend_link`、`site_config`（4）、`user`（1）、`visitor`、`photo_admin_session`。

Dream Space 库：`Dream-LGJ`；由 SQLModel 在 `app/models/` 定义，`init_db()` 建表（需先 `import app.models`）；`backend/seed_dream.py` 重置并灌入 Dream 内容（2026-12-20 晚修复了留言自引用外键导致的 reset 失败）。

**YXL 库 `Dream-Space` 已恢复**（2026-12-20 晚）：20 表 / 1,122 行（3 文章、6 说说、3 相册 21 图、15 留言、1,018 访客、1 管理员；46 条旧 `photo_admin_session` 已清空），dump 在私有 YXL 备份仓库。YXL 与 Dream Space 数据库/进程完全隔离。

## 4. DreamAI 根站（现 `/ai/`）

- 页面：`web/ai/index.html`（原 `web/index.html` 的搬家版本；品牌 `href` 与 `og:url` 指向 `/ai/`）。
- API：`web/assets/js/app.js` 内 6 处 `/api/…` 已改为 `/ai/api/…`；`docs.html` 中 1 处引用同步修改。
- 资源：`/assets/…` 仍在根（Nginx 静态），`/downloads/` 桌面安装包仍可下载，`/docs.html` 等文档页仍在根静态目录。
- 回到个人站：顶部栏「个人空间」按钮、首屏 CTA `进入我的个人空间` → `/`。
- 个人站访问 DreamAI：首页暖色横幅的 `和 Dream AI 聊聊`、导航栏 `Dream AI` 按钮 → `/ai/`。
- systemd：`dreamai-web.service`（8010，2 workers）；部署说明见 `ai/README.md` 与 `ai/deploy/`。

## 5. 与 YXL 的关系

- 根站 = **以原 YXL 版式为底**恢复出来的 Dream Space（梦境空间）；只替换了主人信息（名字、头像、内容、公告），版式 / 配色 / 动态壁纸 / 音乐 / 组件全部保留。**Dream Space 上的原版 Live2D 看板娘已按用户要求整体移除**（`space/public/live2d/` 已删除）。
- 品牌：Dream Space · 梦境空间；公开主人名：**Dream / LiGuijiang**；真实姓名 **李贵江只出现在开发者档案页 `/developer`**（开发者信息例外），其余页面 / 数据库内容 / DreamAI 页面与人格均为 Dream。
- DreamAI 存在感：首页 `DeveloperSpotlight` 为深色 DreamAI 主视觉（快捷提问 + 输入框），`DreamAIFloating` 为全站右下角悬浮窗（SSE 直连 `/ai/api/chat`）；导航 Dream AI 为渐变高亮按钮。
- 原 YXL 个人素材（`images/yxl`、`images/photos`、旧数据库）**不在** LGJ 公开仓库与 Dream Space 根站中。
- **2026-12-20 晚：按用户要求将杨小丽原站完整恢复到 `/yxl`**。源码/素材在 `/www/wwwroot/yxl`（Next 3001、FastAPI 8000、wish 3002），DB `Dream-Space` 导入自查证过的备份 dump（20 表 / 1,122 行，旧 `photo_admin_session` 已清空）；`/yxl` 不再 301。Dream Space 的 `/dream` 旧路径仍 301 回根。
- YXL 完整快照仍在私有仓库 `Li-Guijiang/YXL` 的 `backup/full-site-2026-12-20` 分支；YXL 管理员（`/yxl/admin/` 的 `user=admin`，照片墙管理 `PHOTO_ADMIN_USERNAME=杨小丽`）的密码保持备份原值（bcrypt，无明文）；如需重置请按 `RESTORE.md §11`。
- 详见 `docs/BACKUP-YXL.md`。

## 6. 安全与缓存

- 页面 HTML `no-store`；`/_next/static` immutable；`/images`、`/videos` 7 天；Skyline play 7 天（`?v=` 版本号）。
- CSP：根 Next 与 `/admin/` 使用各自的宽松 CSP（Next 水合 / Vue 后台需要内联）；DreamAI 静态页沿用严格的默认 CSP（`/api/*` 对只有 `default-src 'self'`）；Skyline play 单独 CSP，`frame-ancestors 'self'`。
- 密钥只存在服务器 `.env`（`/www/wwwroot/lgj/backend/.env`、`/www/wwwroot/liguijiang.com/.env`）；仓库仅 `.env.example`。
- 旧 YXL 的备份仓库由于含个人资料与密钥，必须保持 private；恢复后的 `/yxl` 也公开包含她的个人照片/留言，属于用户明确要求的原站恢复。
