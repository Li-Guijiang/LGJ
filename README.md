<div align="center">

<img src="docs/screenshots/root-after.webp" alt="liguijiang.com — DreamAI 首页" width="100%">

<sub>主域名首页：DreamAI · 一个会思考、能协作的通用智能体</sub>

# LGJ · liguijiang.com

**一个域名，两种温度：DreamAI 在首页，Dream Space 在 `/dream`。**

[![Website](https://img.shields.io/badge/live-liguijiang.com-38BDF8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://liguijiang.com)
[![DreamAI](https://img.shields.io/badge/DreamAI-open%20source-6EE7F9?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Li-Guijiang/DreamAI)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-005571?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![License](https://img.shields.io/badge/License-MIT-7FD8C4?style=for-the-badge)](LICENSE)

</div>

---

## ✦ 这是什么

**LGJ** 是李贵江（Dream）的统一数字空间，也是 `liguijiang.com` 这个域名背后的全部内容。

以前，AI 助手、个人博客、3D 场景、项目档案分散在不同地址；现在它们收进同一个入口：

| 地址 | 是什么 | 技术 |
| --- | --- | --- |
| **`liguijiang.com/`** | **DreamAI**：流式对话、深度思考、工作模式、语音输入、本地工作台 | 原生 Web + FastAPI + SSE |
| **`liguijiang.com/dream`** | **Dream Space**：个人空间，文章 / 动态 / 照片墙 / 项目 / 3D 学院 / 天际线 | Next.js 16 + React 19 + Tailwind 4 + FastAPI |
| `liguijiang.com/dream/skyline-express` | **Skyline Express**：约 4 分 16 秒的实时 3D 轻轨旅程（1:1 原作 · Qiuzizhao） | Three.js / WebGL 2 |
| `liguijiang.com/dream/academy` | **3DGS 学院**：704 万高斯点重建的 K2 信息学院 3 楼实景漫游 | 3D Gaussian Splatting |
| `liguijiang.com/lgj/` | 数字化解决方案设计师 · 决赛备赛站 | 静态站点 |
| `liguijiang.com/lsl/` | 刷题工具 / 实验平台 | 静态工具 |
| `liguijiang.com/yxl` | 旧 YXL 地址 → 301 到 `/dream`（原站已完整备份并下线） | Nginx redirect |

> 访客只需要记住一个域名：**`liguijiang.com`**。

---

## ✦ 界面预览

<table>
<tr>
<td width="50%"><img src="docs/screenshots/dream-home.webp" alt="Dream Space 首页"><br><sub><b>Dream Space</b> · 首页（profile / 文章 / 动态 / 照片墙）</sub></td>
<td width="50%"><img src="docs/screenshots/dream-projects.webp" alt="Dream Space 项目"><br><sub><b>项目</b> · LGJ、DreamAI、Skyline Express、3DGS</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/skyline.webp" alt="Skyline Express"><br><sub><b>驶向天际线</b> · 3D 旅程落地页（保留 1:1 原作署名）</sub></td>
<td width="50%"><img src="docs/screenshots/dream-photowall.webp" alt="照片墙"><br><sub><b>照片墙</b> · Skyline / 3DGS 学院 / DreamAI 相册</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dream-developer.webp" alt="开发者档案"><br><sub><b>开发者档案</b> · 关于 Dream 与正在做的事</sub></td>
<td width="50%"><img src="docs/screenshots/skyline-mobile.webp" alt="Skyline 手机轻享版"><br><sub><b>Skyline 手机轻享版</b> · 秒开、不卡；可一键切完整 3D</sub></td>
</tr>
</table>

---

## ✦ 架构

```text
                          https://liguijiang.com
                                   │
                     ┌─────────────┴──────────────┐
                     │            Nginx            │
                     └──────┬──────────────┬──────┘
                            │              │
              /             │              │  /dream  /dream/api  /dream/images
              ▼             │              ▼
   ┌─────────────────────┐  │   ┌───────────────────────────────┐
   │ DreamAI (root)      │  │   │ Dream Space (Next.js 16)      │
   │ static web/         │  │   │ Next 3003 · basePath /dream    │
   │  + /api/ → 8010     │  │   │ React 19 · framer-motion       │
   │  FastAPI + systemd  │  │   └───────────────┬───────────────┘
   └─────────────────────┘  │                   │ /dream/api/
                            │                   ▼
                            │   ┌───────────────────────────────┐
                            │   │ Dream Space API (FastAPI)     │
                            │   │ uvicorn 8001 · SQLModel       │
                            │   │ MySQL Dream-LGJ · admin dist  │
                            │   └───────────────────────────────┘
                            │
                            ├── /lgj/  → sites/lgj   (备赛站)
                            ├── /lsl/  → sites/lsl   (刷题工具 / 实验平台)
                            └── /yxl   → 301 /dream  (YXL 已备份下线)
```

- **一套域名、两个 Next/FastAPI 应用**：`/` 的 DreamAI 与 `/dream` 的 Dream Space 互不抢路由；
  `/api/` 始终属于 DreamAI，`/dream/api/` 属于 Dream Space。
- **DreamAI 与 Dream Space 互相导流**：根站顶部「个人空间」按钮 + 首页 CTA；个人站导航「Dream AI」与首页横幅。
- **同源、无跨域**：两个前端都走各自的同源 API 前缀，Cookie / 上传 / SSE 都不跨域。
- **静态资源分层**：`/dream/images/`、`/dream/skyline-express/` 由 Nginx 直供并长缓存；页面文档强制 `no-store`。

---

## ✦ 仓库结构

```text
LGJ/
├── web/                    # DreamAI 根站前端（当前线上 web/ 快照，含 Dream Space 入口）
├── ai/                     # DreamAI FastAPI 后端（app/、deploy/、README、requirements）
├── space/                  # Dream Space 个人空间（Next.js 16 源码 + public 资源）
│   ├── app/                # 首页 / 文章 / 动态 / 留言 / 照片墙 / 项目 / 学院 / 天际线 / 开发者…
│   ├── components/         # Navbar、音乐播放器、文章卡、首页组件、UI 特效…
│   ├── data/               # 开发者档案、项目、回退内容
│   ├── public/images/      # dream（头像 / DreamAI / Skyline 图集）、academy、developer
│   └── public/skyline-express/  # 3D 体验（优化后的 HTML、配乐、贴图）
├── backend/                # Dream Space FastAPI + 管理后台（Vue dist）+ seed_dream.py
├── sites/                  # /lgj（备赛站）与 /lsl（刷题工具 / 实验平台）静态站
├── deploy/
│   ├── nginx/liguijiang.com.conf   # 线上 Nginx 最终配置
│   ├── nginx/root-dream-space.css  # 根站 Dream Space 入口样式
│   └── pm2.sh                       # 重建 lgj-backend / lgj-frontend
├── scripts/
│   ├── build-space.py      # UTF-8-safe 本地构建 + 打包
│   ├── deploy-space.sh     # 服务器解包部署
│   ├── init-db.py          # 建表
│   ├── seed-space.py       # Dream 内容种子
│   └── start-backend.sh    # 后端 bootstrap
├── docs/
│   ├── ARCHITECTURE.md     # 路由 / 端口 / 数据流 / 请求链路
│   ├── DEPLOYMENT.md       # 从零部署与迭代更新
│   ├── BACKUP-YXL.md       # YXL 站点备份与恢复指引
│   └── screenshots/        # README 用图（webp）
├── LICENSE
└── README.md
```

> 不纳入版本控制：`node_modules`、`.next*`、`.env`、`uploads/` 实际内容、桌面安装包 `web/downloads/`（610 MB）。  
> 桌面版安装包与更新日志仍由线上 `liguijiang.com/download.html` 提供。

---

## ✦ 子项目

### 1 · DreamAI — 通用智能体

- **位置**：`/`、`web/` + `ai/`（另见 [DreamAI 仓库](https://github.com/Li-Guijiang/DreamAI)）
- **能力**：SSE 流式对话、对话 / 工作双模式、深度思考（reasoner）、风格预设、附件阅读、语音输入、本地会话、Markdown + 代码高亮、双主题、移动端适配
- **模型**：默认免费模型，可自带 DeepSeek Key（V3 / R1）
- **安全**：API Key 仅保存在服务器 `.env`；按 IP 滑动窗口限流 + 每日额度 + 并发信号量

### 2 · Dream Space — 个人空间

- **位置**：`/dream`，源码 `space/`，后端 `backend/`
- **页面**：首页、文章（6 篇）、动态（8 条）、留言（4 条）、小说、收藏夹、项目、友链、照片墙（3 个相册 / 14 张）、学院、天际线、归档、音乐、关于、开发者
- **特性**：玻璃拟态 + 动态渐变背景；开发者公告信 / 公告留言板；CMS 管理后台；访客统计；RSS；暗/亮主题；移动端适配
- **数据**：MySQL `Dream-LGJ`（文章 / 分类 / 动态 / 相册 / 留言 / 公告 / 访客 / 配置 / 用户）
- **管理后台**：`/dream/admin/`（账号见服务器 `.env`，不写入仓库）

### 3 · Skyline Express — 驶向天际线

- **位置**：`/dream/skyline-express`；3D 体验 `/dream/skyline-express/play/`
- **原作**：[Qiuzizhao/skyline-express](https://github.com/Qiuzizhao/skyline-express)（**保留 1:1 原作署名**，未移除任何原作者信息）
- **本仓库做的集成与优化**：
  - 19 MB 单文件拆分：配乐 `music.m4a` 按需加载、4 张贴图外部化 → HTML **4.69 MB / 2.73 MB gzip**
  - **自由探索 Pointer Lock**：点左键锁定鼠标（`movementX/movementY` 直接转视角），再点左键 / Esc 解锁
  - **手机轻享版**：实机画面电影式巡游，秒开流畅；可切完整 3D
  - 手机 3D 降载：1× 渲染、1.25MP 预算、阴影 1024、深度 1024、`-m.webp` 贴图（421 KB）
  - 竖屏引导可「一键横屏 / 全屏」或「继续竖屏游玩」，不阻塞操作；安全区适配
- 详细操作：`/dream/skyline-express` 页面内「操作指南」

### 4 · 3DGS 学院

- **位置**：`/dream/academy`
- 704 万高斯点重建 K2 信息学院 3 楼；浏览器内漫游。
- 图片在 `space/public/images/academy/`，说明与图集在 `space/app/academy/`。

---

## ✦ 技术栈

| 层 | 选型 |
| --- | --- |
| 个人空间前端 | Next.js 16（webpack build, basePath `/dream`）、React 19、TypeScript、Tailwind CSS 4、framer-motion、Three.js / @react-three/fiber |
| 个人空间后端 | FastAPI 0.115、SQLModel、MySQL 8、PyMySQL、bcrypt、Pillow、Uvicorn |
| 管理后台 | Vue 3 + Vite 构建产物（`backend/admin/dist`，路径已改写为 `/dream/admin`） |
| AI 主站 | 原生 HTML/CSS/JS + FastAPI + SSE（systemd `dreamai-web`，端口 8010） |
| 3D 体验 | Three.js r187（Skyline）、3D Gaussian Splatting（学院） |
| 部署 | 阿里云 ECS（成都）、Nginx、PM2、SSL、GitHub 仓库 |
| 数据 | MySQL `Dream-LGJ`；媒体 `/dream/images`（仓库内）与 `/dream/uploads`（运行时上传） |

---

## ✦ 本地开发

### DreamAI 主站

```bash
# 1) 后端（ai/）
cd ai
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # 填入模型 / provider 配置
uvicorn app.main:app --port 8010

# 2) 前端（web/）是纯静态的，用任意静态服务器打开即可
python -m http.server 8080 --directory web
# 打开 http://localhost:8080/（需要把 /api/ 反代到 8010）
```

### Dream Space 个人空间

```bash
# 前端：space/  （Node 20+）
cd space
npm ci
npm run dev                    # 默认 http://localhost:3000/dream

# 后端：backend/  （Python 3.11+）
cd ../backend
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # 填入 DATABASE_URL / SECRET_KEY / PHOTO_ADMIN_PASSWORD_HASH
# 建表 + 灌入 Dream 内容
PYTHONPATH=. python ../scripts/init-db.py
PYTHONPATH=. python seed_dream.py
uvicorn app.main:app --port 8001
# 前端本地需要把 /dream/api 指向 8001（见 next.config.ts 的 rewrites 与后端端口）
```

> 本地构建：`python scripts/build-space.py`（Node 20+，UTF-8-safe 字体临时补丁，构建后自动还原 layout）。  
> 生产构建使用 `NEXT_DIST_DIR` 输出，避免污染 `space/.next`。

---

## ✦ 部署

完整步骤见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)，生产 Nginx 配置见 [deploy/nginx/liguijiang.com.conf](deploy/nginx/liguijiang.com.conf)。

```text
PM2
├── lgj-backend    python -m uvicorn app.main:app --port 8001   (cwd: /www/wwwroot/lgj/backend)
└── lgj-frontend   next start -p 3003 -H 127.0.0.1              (cwd: /www/wwwroot/lgj/space)

systemd
└── dreamai-web    uvicorn app.main:app --host 127.0.0.1 --port 8010 --workers 2
```

关键路径：`/www/wwwroot/lgj/{backend,space,venv}`、`/www/wwwroot/liguijiang.com/{web,app,lgj,lsl}`、`/www/wwwroot/liguijiang.com-data`、DB `Dream-LGJ`。

---

## ✦ 数据、备份与隐私

- **Dream Space 的内容全部是 Dream 自己的**：文章、动态、相册、留言均为本次重建时写入的全新内容；照片为 DreamAI / Skyline / 3DGS 学院等项目可视化，不含任何旧 YXL 个人素材。
- **旧 YXL 站点已完整备份并从服务器移除**：
  - 备份位于私有仓库 [`Li-Guijiang/YXL`](https://github.com/Li-Guijiang/YXL)，分支 `backup/full-site-2026-12-20`，tag `yxl-server-backup-2026-12-20`；
  - 2,478 个文件 / 约 272 MiB，含 Next.js 源码、全部 public 素材（live2d / 个人图集 / 音频 / 视频）、FastAPI 后端与 admin、uploads、MySQL 全量 dump（20 表 1,122 行，恢复校验通过）、Nginx/PM2/脚本与还原文档；
  - 详见 [docs/BACKUP-YXL.md](docs/BACKUP-YXL.md)。备份仓库因包含个人资料与密钥，已设为 **private**。
- 本仓库不包含任何 `.env`、数据库密码、管理员口令或访客数据；`backend/uploads/` 仅为空目录占位。

---

## ✦ 致谢 & License

- **Skyline Express 原作**：[Qiuzizhao](https://github.com/Qiuzizhao) — 原仓库 `Qiuzizhao/skyline-express`。页面保留「1:1 原作 · Qiuzizhao」署名；本仓库仅做了站点接入、资源外置、指针锁定 / 手机适配与性能优化。内置 Three.js 的 MIT 许可声明随原文件保留。
- **DreamAI**：李贵江（Dream）及贡献者，[DreamAI 仓库](https://github.com/Li-Guijiang/DreamAI)。
- 其他第三方库版权归各自作者所有；Dream Space 管理后台基于 Vue 3 / Element Plus 等开源项目构建。
- 本仓库代码以 **MIT License** 发布（见 [LICENSE](LICENSE)），原 YXL 备份与第三方素材除外。

<div align="center">

**[liguijiang.com](https://liguijiang.com) · [Dream Space](https://liguijiang.com/dream) · [DreamAI](https://github.com/Li-Guijiang/DreamAI)**

<sub>把想法做成能跑的东西，再把它认真记录下来。 · Dream · 2026</sub>

</div>
