# 部署与更新 · DEPLOYMENT

> 目标：一台 Linux 服务器上，一个 Nginx 站点即可提供 `liguijiang.com` 的全部内容。
> 本文以当前线上路径为例（`/www/wwwroot/lgj`、`/www/wwwroot/liguijiang.com`），换机器时按需替换。

## 0. 依赖

- Node.js **20+**（当前线上 20.12）、npm
- Python **3.11+**（当前线上 3.13）
- MySQL 8、Nginx、PM2、systemd
- 证书：`/www/server/nginx/conf/ssl/liguijiang.com.pem` + `.key`（按实际路径修改 Nginx）

## 1. 目录布局

```text
/www/wwwroot/liguijiang.com/
├── web/                 # DreamAI 前端（仓库 web/）
├── app/                 # DreamAI FastAPI（仓库 ai/app/）
├── deploy/              # systemd 模板等（仓库 ai/deploy/）
├── .venv/               # DreamAI Python 依赖
├── .env                 # DreamAI 密钥（不入库）
├── data/                # DreamAI 运行时数据（不入库）
├── lgj/                 # 备赛站（仓库 sites/lgj/）
└── lsl/                 # 工具站（仓库 sites/lsl/）

/www/wwwroot/lgj/
├── space/               # Dream Space Next.js 构建 + public + node_modules
├── backend/             # Dream Space FastAPI + admin/dist + uploads
└── venv/                # 后端 Python 依赖
```

MySQL：`Dream-LGJ`（用户 `Dream`，仅授予该库权限）。

## 2. 首次部署 / 从仓库恢复

### 2.1 DreamAI 根站

```bash
# 静态前端
mkdir -p /www/wwwroot/liguijiang.com/web
rsync -a --delete web/ /www/wwwroot/liguijiang.com/web/
#   ⚠ 若服务器 web/downloads/ 保留了桌面安装包，rsync 时排除它：
#   rsync -a --exclude downloads/ web/ /www/wwwroot/liguijiang.com/web/

# 后端
rsync -a ai/app/ /www/wwwroot/liguijiang.com/app/
cp ai/requirements.txt /www/wwwroot/liguijiang.com/requirements.txt
cd /www/wwwroot/liguijiang.com
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env    # 填入 DREAMAI_* / provider keys
# systemd 单元：参考 ai/deploy/dreamai-web.service，渲染路径与用户后安装
systemctl enable --now dreamai-web
curl -s http://127.0.0.1:8010/   # 确认 8010 有响应
```

> DreamAI 前端依赖 `/api/` 反代到 8010；Nginx 配置中该 location 必须保持 `proxy_buffering off`。

### 2.2 Dream Space 后端

```bash
mkdir -p /www/wwwroot/lgj/{backend,space,venv}
rsync -a --exclude node_modules --exclude __pycache__ --exclude .env backend/ /www/wwwroot/lgj/backend/
cd /www/wwwroot/lgj/backend
python3 -m venv /www/wwwroot/lgj/venv
/www/wwwroot/lgj/venv/bin/pip install -r requirements.txt
cp .env.example .env
# 编辑 .env：DATABASE_URL / SECRET_KEY / PHOTO_ADMIN_PASSWORD_HASH / CORS_ORIGINS
#   bcrypt 哈希生成：
#   /www/wwwroot/lgj/venv/bin/python -c "import bcrypt; print(bcrypt.hashpw(b'STRONG_PASSWORD', bcrypt.gensalt()).decode())"
```

建库（MySQL root）：

```sql
CREATE DATABASE IF NOT EXISTS `Dream-LGJ` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'Dream'@'localhost' IDENTIFIED BY 'STRONG_DB_PASSWORD';
GRANT ALL PRIVILEGES ON `Dream-LGJ`.* TO 'Dream'@'localhost';
FLUSH PRIVILEGES;
```

初始化表 & 灌入 Dream 内容：

```bash
cd /www/wwwroot/lgj/backend
PYTHONPATH=. /www/wwwroot/lgj/venv/bin/python ../scripts/init-db.py
PYTHONPATH=. /www/wwwroot/lgj/venv/bin/python seed_dream.py
# 或直接：bash scripts/start-backend.sh
```

启动后端（PM2）：

```bash
pm2 start /www/wwwroot/lgj/venv/bin/python --name lgj-backend --cwd /www/wwwroot/lgj/backend \
  -- -m uvicorn app.main:app --host 0.0.0.0 --port 8001
curl -s http://127.0.0.1:8001/api/health     # {"status":"ok"}
```

> **不要**用 `pm2 start uvicorn`（会走 node 解释器）；统一用 `python -m uvicorn`。`deploy/pm2.sh` 已封装。
> 管理后台 `/dream/admin/` 的静态包在 `backend/admin/dist`（路径已改成 `/dream/admin` 与 `/dream/api`）。

### 2.3 Dream Space 前端

**方式 A · 本地构建 + 上传（线上当前方式，推荐）**

```bash
# 本地：Node 20+，装依赖
cd space && npm ci
# 在仓库根目录：UTF-8-safe 构建（会临时去掉 Google Fonts import 并还原 layout）
python scripts/build-space.py
# 产出 .tmp/lgj-next-final.tgz 与 .tmp/lgj-public.tgz

# 上传
scp .tmp/lgj-next-final.tgz .tmp/lgj-public.tgz root@SERVER:/root/

# 服务器
mkdir -p /www/wwwroot/lgj/space/.next /www/wwwroot/lgj/space/public
# 首次需要源码里的 next.config.ts / package.json / node_modules：
rsync -a --exclude node_modules --exclude .next space/ /www/wwwroot/lgj/space/
cd /www/wwwroot/lgj/space && npm ci --omit=dev   # 首次安装；之后更新构建无需重装
tar -xzf /root/lgj-next-final.tgz -C .next
tar -xzf /root/lgj-public.tgz -C public
# （可选）保持源码里的脚本/配置最新：再 rsync 一次 --exclude node_modules --exclude .next --exclude public
pm2 start /www/wwwroot/lgj/space/node_modules/.bin/next --name lgj-frontend \
  --cwd /www/wwwroot/lgj/space -- start -p 3003 -H 127.0.0.1
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3003/dream
```

**方式 B · 服务器直接构建**（1.8 GB 内存机器易 OOM；不推荐，必要时加 swap / `NODE_OPTIONS=--max-old-space-size=2048`）

> 更新时保持 `NEXT_DIST_DIR` 指向新目录、构建后替换 `.next`，可避免半成品覆盖。
> `next.config.ts` 里的 `basePath: "/dream"` 在 **`next start` 运行时**也会被读取 —— 服务器 `space/` 根目录必须有该文件，否则所有 `/dream` 请求会 404。

### 2.4 Nginx

```bash
cp deploy/nginx/liguijiang.com.conf /www/server/panel/vhost/nginx/liguijiang.com.conf
# 按服务器实际调整 SSL 证书路径 / www 用户 / 日志路径
nginx -t && nginx -s reload
```

配置中关键块：`/api/ → 8010`、`/dream → 3003`、`/dream/api/ → 8001`、`/dream/admin/ → 8001`、`/dream/images/` 与 `/dream/skyline-express/` 的 alias、`/yxl` 的 301、`/lgj/` 与 `/lsl/` 的静态块。

### 2.5 更新流程（日常）

```bash
# 改前端 → 本地 build → 上传 → 解包 → 重启
python scripts/build-space.py
scp .tmp/lgj-next-final.tgz .tmp/lgj-public.tgz root@SERVER:/root/
ssh root@SERVER 'bash /path/to/LGJ/scripts/deploy-space.sh'

# 仅改 public（图片 / Skyline 贴图 / play html）
tar -czf .tmp/lgj-public.tgz -C space/public .
scp .tmp/lgj-public.tgz root@SERVER:/root/
ssh root@SERVER 'cd /www/wwwroot/lgj/space && rm -rf public && mkdir public && tar -xzf /root/lgj-public.tgz -C public'

# 改后端
rsync ... backend/app/ → /www/wwwroot/lgj/backend/app/
pm2 restart lgj-backend

# 改 Nginx
nginx -t && nginx -s reload
```

**缓存注意**：`space/public/skyline-express/play/index.html` 走 7 天缓存，改动后要同步升 `SkylineExperience.tsx` 里的 `PLAY_URL` 版本号（`?v=YYYYMMDD…`）并重新构建；`lgj-space` 中 `public/skyline-express/play/` 内的 `index.html` 与 `index.html.gz` 必须保持内容一致（`gzip -9 -c index.html > index.html.gz`）。

## 3. 验证清单

```bash
curl -sI https://liguijiang.com/ | head -1                        # 200
curl -sI https://liguijiang.com/dream | head -1                    # 200
curl -s https://liguijiang.com/dream/api/health                    # {"status":"ok"}
curl -s https://liguijiang.com/dream/api/site-config               # Dream · 个人空间
curl -s https://liguijiang.com/dream/api/posts?status=published | head -c 200
curl -sI https://liguijiang.com/dream/skyline-express/play/ | head -1   # 200
curl -sI https://liguijiang.com/yxl | grep -i location            # 301 → /dream
```

页面：`/dream`、`/dream/posts`、`/dream/projects`、`/dream/photowall`、`/dream/academy`、`/dream/skyline-express`、`/dream/developer`、`/dream/about`、`/dream/messages`、`/dream/moments`、`/dream/timeline`、`/dream/music`、`/dream/novel`、`/dream/bookmark`、`/dream/friends`、`/dream/garden`、`/dream/feed`、`/dream/admin/`。

## 4. 回滚

- 前端：每次构建产物保留在 `space/.nextbuild-lgj-final-*`，或发布前备份 `space/.next`；替换回旧目录并 `pm2 restart lgj-frontend`。
- Nginx：改动前备份到 `/root/*.conf.bak-*`；`nginx -t` 失败时恢复后 reload。
- 数据库：`mysqldump --single-transaction Dream-LGJ | gzip > backup.sql.gz` 后再执行 `seed_dream.py` 等破坏性操作。
- DreamAI：`ai/` + `web/` 是稳定版本；升级前同样备份 `.env` 与 `data/`。

## 5. 备注

- `scripts/build-space.py` 的字体处理是**临时**的：`next/font/google` 在无外网构建机上会失败，脚本只在构建时删掉 import 并改 className，`finally` 里逐字节还原并校验 SHA-256。
- 生产 `NEXT_PUBLIC_API_URL` 未设置；`app/page.tsx` 服务端取统计时硬编码 `http://127.0.0.1:8001`（见源码），`app/feed/route.ts`、`app/api/music/route.ts` 同样指向 `127.0.0.1:8001`。若改端口，请一并修改。
- `backend/uploads/` 上线后由后台写入；仓库只保留 `.gitkeep`。
- 管理员账号/口令、数据库密码、`SECRET_KEY` 只在服务器 `.env`；初始口令仅由站长本人保存，建议首次登录后在 `.env` 更新 `PHOTO_ADMIN_PASSWORD_HASH` 并 `pm2 restart lgj-backend`。
