# 部署与更新 · DEPLOYMENT

> 现在的线上结构：`/` = Dream Space（梦境空间，Next.js 3003，无 basePath）；`/ai` = DreamAI；`/api` = 个人站 FastAPI（8001）；`/ai/api` = DreamAI（8010）；`/admin`、`/uploads`、`/images`、`/videos`、`/skyline-express` 均在根路径下；`/live2d/` 已删除。

## 0. 依赖与目录

- Node.js 20+、Python 3.11+、MySQL 8、Nginx、PM2、systemd、SSL 证书
- 代码目录：
  - `/www/wwwroot/liguijiang.com/` — DreamAI：`web/`（静态）、`app/`（FastAPI）、`.venv/`、`.env`、`data/`
  - `/www/wwwroot/liguijiang.com/{lgj,lsl}` — 备赛站 / 工具站
  - `/www/wwwroot/lgj/space/` — Dream Space（梦境空间） Next 构建 + `public/` + `node_modules` + `next.config.ts`
  - `/www/wwwroot/lgj/backend/` — FastAPI + `admin/dist` + `uploads/` + `.env`
  - `/www/wwwroot/lgj/venv/` — 后端 Python 依赖
- MySQL：`Dream-LGJ`（用户 `Dream`）

## 1. 首次部署 / 从仓库恢复

### 1.1 DreamAI（`/ai`）

```bash
mkdir -p /www/wwwroot/liguijiang.com/web
# web/ 中 assets、docs.html、download.html、changelog.html、offline.html、manifest 等仍在根静态目录
rsync -a --exclude downloads/ web/ /www/wwwroot/liguijiang.com/web/
# 注意保留服务器上的 web/downloads/（610 MB 桌面安装包，不随仓库分发）
rsync -a ai/app/ /www/wwwroot/liguijiang.com/app/
cp ai/requirements.txt /www/wwwroot/liguijiang.com/requirements.txt
cd /www/wwwroot/liguijiang.com
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env   # 填 DREAMAI_* / provider keys
# 安装 systemd 单元（参考 ai/deploy/dreamai-web.service，端口 8010，2 workers）
systemctl enable --now dreamai-web
curl -s http://127.0.0.1:8010/api/health
```

**关键点**：
- `web/ai/index.html` 为 `/ai/` 页面；`web/assets/js/app.js` 的 API 已指向 `/ai/api/`；`web/assets/`、`/docs.html`、`/download.html`、`/changelog.html` 仍在根静态。
- Nginx 需有 `/ai/` 静态 alias、`/ai/api/` → 8010（`proxy_buffering off`）、`/assets/`、`/downloads/`、`/docs.html` 等静态 location（`deploy/nginx/liguijiang.com.conf` 已包含）。
- 老 `/index.html` 已 redirect 到 `/ai/`；`/` 不再由 DreamAI 占用。

### 1.2 Dream Space（梦境空间）后端

```bash
mkdir -p /www/wwwroot/lgj/{backend,space,venv}
rsync -a --exclude node_modules --exclude __pycache__ --exclude .env backend/ /www/wwwroot/lgj/backend/
cd /www/wwwroot/lgj/backend
python3 -m venv /www/wwwroot/lgj/venv
/www/wwwroot/lgj/venv/bin/pip install -r requirements.txt
cp .env.example .env
# .env: DATABASE_URL（Dream-LGJ）、SECRET_KEY、PHOTO_ADMIN_PASSWORD_HASH、CORS_ORIGINS...
```

建库 + 初始化 + 灌内容：

```sql
CREATE DATABASE IF NOT EXISTS `Dream-LGJ` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'Dream'@'localhost' IDENTIFIED BY 'STRONG_DB_PASSWORD';
GRANT ALL PRIVILEGES ON `Dream-LGJ`.* TO 'Dream'@'localhost';
FLUSH PRIVILEGES;
```

```bash
cd /www/wwwroot/lgj/backend
PYTHONPATH=. /www/wwwroot/lgj/venv/bin/python ../scripts/init-db.py
PYTHONPATH=. /www/wwwroot/lgj/venv/bin/python seed_dream.py
pm2 start /www/wwwroot/lgj/venv/bin/python --name lgj-backend --cwd /www/wwwroot/lgj/backend \
  -- -m uvicorn app.main:app --host 0.0.0.0 --port 8001
curl -s http://127.0.0.1:8001/api/health   # {"status":"ok"}
```

后台在 `/admin/`；Vue `dist` 已把 API / 资源前缀改成 `/api`、`/admin`。Nginx 的 `/admin/` → 8001、`/api/` → 8001、`/uploads/` → 8001。

### 1.3 Dream Space（梦境空间）前端（根路径）

```bash
# 本地 Node 20+
cd space && npm ci
cd ..
python scripts/build-space.py      # UTF-8-safe；产出 .tmp/root-next.tgz
# 首次同步源码与素材（public/ 的 videos、images、skyline-express；无 live2d）
rsync -a --exclude node_modules --exclude .next --exclude '.nextbuild-*' space/ /www/wwwroot/lgj/space/
cd /www/wwwroot/lgj/space && npm ci --omit=dev
# 上传并解包
scp .tmp/root-next.tgz root@SERVER:/root/
ssh root@SERVER 'cd /www/wwwroot/lgj/space && rm -rf .next && mkdir .next && tar -xzf /root/root-next.tgz -C .next'
pm2 start /www/wwwroot/lgj/space/node_modules/.bin/next --name lgj-frontend \
  --cwd /www/wwwroot/lgj/space -- start -p 3003 -H 127.0.0.1
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3003/
```

**必须注意**：
- `space/next.config.ts` 必须存在于服务器 `space/` 根目录（现在没有 basePath，但仍需此文件配置 `distDir`/rewrites）；`package.json` 同理。
- 根路径部署：`basePath` 已移除；`siteConfig.apiBaseUrl = ""` → 请求 `/api`。
- `public/` 里 `videos`、`images`（其中 `developer/avatar-*.jpg` 与 `dream/avatar-dream.jpg` 都是图三头像）、`skyline-express` 需随站上传；这些由 Nginx alias 直接提供。**Live2D 已移除**，`public/live2d/` 不存在。
- `images/`、`videos/`、`skyline-express/` 的 Nginx alias 直接指向 `space/public/…`。

### 1.4 Nginx

```bash
cp deploy/nginx/liguijiang.com.conf /www/server/panel/vhost/nginx/liguijiang.com.conf
# 按实际调整 SSL 路径 / 日志 / www 用户
nginx -t && nginx -s reload
```

关键 location（完整配置见 `deploy/nginx/liguijiang.com.conf`）：

| location | 去向 |
| --- | --- |
| `/` | Next 3003（根路径页面） |
| `/api/music`、`/api/uapis` | Next 3003 |
| `/api/` | 8001 `/api/` |
| `/uploads/` | 8001 `/uploads/` |
| `/admin/` | 8001 `/admin/` |
| `/images/`、`/videos/` | alias `space/public/…` |
| `/skyline-express/play/`、`/skyline-express/` | alias `space/public/skyline-express/…`（play 有 `gzip_static`） |
| `/_next/static/` | Next 3003，immutable |
| `/ai/` | 静态 `web/`（`web/ai/index.html` 等） |
| `/ai/api/` | 8010 `/api/`（SSE 不缓冲） |
| `/assets/`、`/downloads/`、`/docs.html`、`/download.html`、`/changelog.html` | 静态 `web/` |
| `/lgj/`、`/lsl/` | 静态 sites |
| `/dream`、`/dream/*` | 301 / rewrite → `/` |
| `/yxl`、`/yxl/*` | 3001（杨小丽原站 Next；`/yxl/api` → 8000、`/yxl/wish` → 3002） |

### 1.5 更新流程

```bash
# 前端：本地改 → 构建 → 上传 → 解包 → 重启；改 public 时上传素材包
python scripts/build-space.py
scp .tmp/root-next.tgz root@SERVER:/root/
ssh root@SERVER 'cd /www/wwwroot/lgj/space && rm -rf .next && mkdir .next && tar -xzf /root/root-next.tgz -C .next && pm2 restart lgj-frontend'
# 仅改 public（图片 / 视频 / Skyline 贴图）
tar -czf .tmp/root-public-add.tar.gz -C space/public images videos skyline-express
scp .tmp/root-public-add.tar.gz root@SERVER:/root/
ssh root@SERVER 'tar -xzf /root/root-public-add.tar.gz -C /www/wwwroot/lgj/space/public'

# 后端
rsync ... backend/app/ → /www/wwwroot/lgj/backend/app/ && pm2 restart lgj-backend
# Nginx
nginx -t && nginx -s reload
```

**缓存**：`space/public/skyline-express/play/index.html` 走 7 天缓存；改动它后要升 `SkylineExperience.tsx` 里的 `PLAY_URL` 版本号（`?v=…`）并重编；`index.html` 与 `index.html.gz` 必须一致（`gzip -9 -c index.html > index.html.gz`）。页面 HTML 为 `no-store`；`public/images/...` 默认 7 天。

## 2. 验证清单

```bash
curl -s https://liguijiang.com/ | grep -o '<title>[^<]*'                  # Dream Space · 梦境空间
curl -s https://liguijiang.com/ai/ | grep -o '<title>[^<]*'               # Dream AI
curl -s https://liguijiang.com/academy | grep -o '3D 学院场景' | head -1 # 学院标题
curl -sI https://liguijiang.com/live2d/jsdelivr/random/autoload.js | head -1 # 应为 404
curl -s https://liguijiang.com/api/health                                  # {"status":"ok"}
curl -s https://liguijiang.com/ai/api/config | head -c 120                 # DreamAI config
curl -s https://liguijiang.com/api/site-config
curl -sI https://liguijiang.com/images/dream/avatar-dream.jpg | head -1   # 200
curl -sI https://liguijiang.com/videos/bg1.mp4 | head -1
curl -sI https://liguijiang.com/skyline-express/play/ | head -1
curl -sI https://liguijiang.com/dream | grep -i location                 # 301 → /
curl -sI https://liguijiang.com/yxl | grep -i location                  # 301 → /
```

页面：`/`、`/posts`、`/moments`、`/photowall`、`/projects`、`/developer`、`/about`、`/academy`、`/skyline-express`、`/messages`、`/timeline`、`/music`、`/novel`、`/bookmark`、`/friends`、`/garden`、`/feed`、`/admin/`、`/ai/`、`/docs.html`、`/download.html`、`/lgj/`、`/lsl/`。

## 3. 回滚

- 前端：保留 `space/.next-dream-bak`（上一版构建）或重新构建；换回 `.next` 并 `pm2 restart lgj-frontend`。
- Nginx：改动前备份 `/root/liguijiang.com.conf.before-root-20261220`；`nginx -t` 失败时恢复再 reload。
- DreamAI：`/root/dreamai-web-before-ai-20261220.tgz` 是移动到 `/ai` 之前的 `web/` 快照（不含 downloads）。
- YXL 原站：`/root/liguijiang.com.conf.before-yxl-restore` 是恢复 `/yxl` 前的 Nginx 备份；`/www/wwwroot/yxl` 为恢复后的源码/素材；`/www/wwwroot/yxl/Kirameku/.next` 来自本地 build `b4kHjw-IlY_5gjoTJd1-i`；DB 快照导入记录见 `docs/BACKUP-YXL.md`。
- 数据库：`mysqldump --single-transaction Dream-LGJ | gzip > backup.sql.gz`；`seed_dream.py` 是破坏性重灌（会重置内容表，不清 visitor / session）。
- YXL 旧站恢复见私有仓库的 `RESTORE.md`；**2026-12-20 晚已恢复至 `/yxl`**（`yxl-frontend` 3001 / `yxl-backend` 8000 / `yxl-wish` 3002；DB `Dream-Space` 20 表 / 1,122 行，旧管理员会话 46 条已清空）；`/dream` 仍 301。详见 `docs/BACKUP-YXL.md`。

## 4. 备注

- `scripts/build-space.py` 在构建时临时删除 `next/font/google` import（构建机访问 Google Fonts 失败）并在 `finally` 还原 `app/layout.tsx`（SHA-256 校验）；这是构建机网络妥协，不是线上字体方案。
- 根路径下 Next 不使用 `NEXT_PUBLIC_API_URL`：`app/page.tsx` 服务端统计硬编码 `http://127.0.0.1:8001`；`app/feed/route.ts`、`app/api/music/route.ts` 同样指向 8001。DreamAI 静态 app.js 的 API base 为 `/ai/api/`。
- 管理后台账号 / 密码、DB 密码、`SECRET_KEY` 只在服务器 `.env`。首次部署后请改 `PHOTO_ADMIN_PASSWORD_HASH` 并 `pm2 restart lgj-backend`。管理员账号是 **`LGJ`**：照片墙弹窗用 `PHOTO_ADMIN_USERNAME=LGJ` + `PHOTO_ADMIN_PASSWORD_HASH`；`/admin/` 用 `user` 表（`username=LGJ`，`seed_dream.py` 写入 bcrypt 哈希）。
- 真实姓名只出现在 `/developer` 开发者档案页（`space/data/developer.ts` 的 `name`）；其余公开处为 Dream / LiGuijiang。DreamAI 的 `ai/app/config.py` 中 `OWNER_NAME="Dream"`、`OWNER_NAME_LATIN="LiGuijiang"`。
- 首页 DreamAI 主视觉 = `space/components/home/DeveloperSpotlight.tsx`；全站悬浮窗 = `space/components/widgets/DreamAIFloating.tsx`（在 `app/layout.tsx` 挂载），直接 `POST /ai/api/chat`（SSE）；无需额外 Nginx 路由（走 `/ai/api/`）。
