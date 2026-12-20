# YXL 备份与下线记录 · BACKUP-YXL

> **2026-12-20 晚 · 已按用户要求恢复上线**：`https://liguijiang.com/yxl` 现在就是杨小丽原站。
> - `/www/wwwroot/yxl/{Kirameku,Kirameku-backend,wish}` 已从本仓库快照恢复；Next 构建 `.next`（本地重建，baseID `b4kHjw-IlY_5gjoTJd1-i`，`basePath=/yxl`）；`node_modules` 复用 `/www/wwwroot/lgj/space/node_modules`（依赖完全一致），Python venv 复用 `/www/wwwroot/lgj/venv`（Py 3.13.7，依赖齐全）。
> - MySQL：`Dream-Space` 已重建并导入 `database/Dream-Space-2026-12-20.sql.gz` → **20 表 / 1,122 行**（3 文章、6 说说、3 相册 21 图、15 留言、1,018 访客、1 管理员）；`photo_admin_session` 46 条旧会话已清空。
> - PM2：`yxl-frontend`（3001）、`yxl-backend`（8000）、`yxl-wish`（3002，`PORT=3002 BASE_PATH=/yxl/wish DATA_DIR=/www/wwwroot/yxl/wish/data`）均 online；`/yxl/api`、`/yxl/uploads`、`/yxl/admin`、`/yxl/wish`、YXL 素材 alias 已并入当前 Nginx。
> - 原后台账号/口令仍为备份中的原值（`/yxl/admin/` 的 `user=admin`，照片墙管理员 `杨小丽`，均只有 bcrypt），未重置；如需要可按 `RESTORE.md §11` 重置。
> - Dream Space（`/`、`/ai`、`/admin`、`/dream` 301、`/lgj`、`/lsl`）未受影响；Nginx 恢复前备份 `/root/liguijiang.com.conf.before-yxl-restore`。

> 2026-12-20 下午：YXL 站点在完成**完整备份与恢复校验**后曾从服务器删除并 301 到 `liguijiang.com/`；**同日晚上已按用户要求原样恢复到 `/yxl`（见上方最新状态）**，以下为备份/删除过程记录。  
> 备份保存在独立仓库 **[Li-Guijiang/YXL](https://github.com/Li-Guijiang/YXL)**（已设为 **private**，因为包含个人照片、留言、IP、数据库与密钥）。

## 1. 备份在哪里

| 项目 | 值 |
| --- | --- |
| 仓库 | `Li-Guijiang/YXL`（private / visibility=private） |
| 备份分支 | `backup/full-site-2026-12-20` |
| 分支 tip | `57c3dc79a9bb4f7e7fecadb6763da3e9d77dc28b` |
| Tag | `yxl-server-backup-2026-12-20`（annotated，指向同一 tip） |
| 快照提交 | `0ac9804d94715b73823f3f2164b7b78e7d33f9fd`（新增 2,286 文件） |
| 文档提交 | `d1befd1`（BACKUP-INFO）、`57c3dc7`（VERIFICATION） |
| main 当前 | `47fa721714456cec4c3bb21b776b41a0977167d7`（仅新增 `SERVER-BACKUP.md`，未改动旧 main 内容） |
| 快照时间 | 2026-12-20 14:39 CST |
| 规模 | 2,478 文件 / 285,371,909 B（272.2 MiB）；manifest 范围 2,284 文件 |

**从哪里开始读**：检出 `backup/full-site-2026-12-20` 分支，先看根目录：

- `RESTORE.md` — 完整还原步骤（含数据库、后端、前端、wish、Nginx、PM2、校验、缺口说明）
- `BACKUP-INFO.md` — 快照摘要
- `VERIFICATION.md` — 校验证据
- `MANIFEST.sha256` — 逐文件 SHA-256
- `database/row-counts.json` — 20 表行数 + checksum 校验结果

```bash
git clone --branch backup/full-site-2026-12-20 --depth 1 \
  git@github.com:Li-Guijiang/YXL.git yxl-backup
cd yxl-backup
less RESTORE.md
```

## 2. 备份包含什么

分支根目录兼顾了“旧 main 原有文件”与“服务器快照”：

```text
www/wwwroot/yxl/
├── Kirameku/                # Next.js 16 前端完整源码 + public 全部素材
│   └── public/              # 261 MB：images（含 images/yxl 个人图集，21 MB）、academy、developer、
│                            #         projects、videos、skyline-express、live2d（218 MB / 1,178 文件）
├── Kirameku-backend/        # FastAPI 后端源码 + admin 源码/已构建 dist + uploads（67 文件）+ .env
└── wish/                    # Node 静态祝福站（server.js / public / data）
database/Dream-Space-2026-12-20.sql.gz   # 全量 mysqldump（36.7 KB gz / 392 KB 解压）
ops/                         # Nginx 快照、PM2 描述、/root 下 64 个 YXL 相关脚本、pip freeze、版本信息
```

**数据库**：`Dream-Space`，20 张表 / 1,122 行（含 `photo_admin_session` 46 条、`visitor` 1,018 条）。已导入临时库 `Dream-Space-restore-test` 验证：20 表齐全、逐表行数相同、`CHECKSUM TABLE` 20/20 相同；随后删除临时库。live 库 `Dream-Space` 在备份校验完成后才被 `DROP`。

**有意不包含**（见 `RESTORE.md §13`）：

- `node_modules`、`.next*` 构建缓存、Python `venv`、`admin/node_modules`（用 lockfile / requirements 重装）
- `Kirameku-backend.bak-photoadmin`（925 MB 旧备份）
- `/www/backup/yxl-migrate`、日志、`__pycache__`
- MySQL 用户授权、SSL 证书（需按 RESTORE.md 重建）

**恢复不是一 key 的**：前端与 admin 需重建；`RESTORE.md` 给出了 Google Fonts 不可达时的构建处理，并说明 admin 口令只能 bcrypt 校验、无法反推明文，需按 §11 重置照片墙管理员。备份包含 `.env`（数据库口令、SECRET_KEY、管理员 hash）——这也是仓库必须保持 private 的原因。

## 3. 为什么删、删了什么

服务器磁盘吃紧（原 `wwwroot/yxl` 约 **4.4 GB**：前端 2.5 GB、后端 876 MB、旧 backend 备份 927 MB、venv 141 MB、wish 1.3 MB），且全部内容已经可恢复，于是：

1. 备份并验证（如上）；
2. `pm2 delete yxl-frontend yxl-backend yxl-wish`；
3. `DROP DATABASE Dream-Space`；
4. `rm -rf /www/wwwroot/yxl`；
5. Nginx 中 `location /yxl` 与 `/yxl/*` 改为 **301 → `/`**（上一版 `/` 也 301 回根；保留旧链接可用）；
6. 释放约 **4.4 GB**（删除后磁盘可用从 ~8.6 GB 回到 ~12 GB）。

**没有搬走什么**：当前 `/` 站点不是从 YXL 数据库复制的，全部内容是本次为 Dream 重新写的（见 `backend/seed_dream.py`）；YXL 的个人照片、留言、AI 对话内容都不会出现在 Dream Space 中。旧 `main` 的 Node 版本代码也原样保留在 `main` 分支。

## 4. 如果要恢复 YXL

按 `RESTORE.md` 在该分支中操作，概要：

1. 新建 MySQL 库 `Dream-Space` 并导入 `database/Dream-Space-2026-12-20.sql.gz`（dump 内含 `CREATE DATABASE/USE`；建议先导入临时库演练）。
2. 按 `Kirameku-backend/.env` 重建 `www/wwwroot/yxl/Kirameku-backend`，建 venv、装 `requirements.txt`（或 `ops/pip-freeze.txt`）、启动 `uvicorn app.main:app --port 8000`。
3. 前端重建：`Kirameku` 装依赖，按 RESTORE 的说明临时处理 `next/font/google` 后构建，`next start -p 3001 -H 127.0.0.1`（basePath 仍为 `/yxl`）。
4. `wish`：`node server.js`（3002）。
5. 用 `ops/nginx-liguijiang.com.conf.snapshot` 恢复 YXL 的 location 块（注意该快照早于 14:43 的 `/yxl → /` 改动；当前线上配置在 `LGJ/deploy/nginx/liguijiang.com.conf`）。
6. 管理员口令按 `RESTORE.md §11` 重置（bcrypt hash 无法反推明文）。

> 恢复 YXL 会与当前 `/` 的路由/数据库安排冲突：先决定使用独立域名或独立端口；不要覆盖 `Dream-LGJ` 数据库。

## 5. 一句话总结

**内容都在，能原样恢复；线上已释放空间，旧地址自动去新家。**
