<div align="center">

<img src="docs/screenshots/root-home.webp" alt="liguijiang.com — Dream · 专属站点（恢复原版 YXL 版式）" width="100%">

<sub>根路径：恢复原版 YXL 的版式、配色、动态壁纸、音乐与全部组件，只把她的信息换成 Dream 的</sub>

# LGJ · liguijiang.com

**一个域名，全部都在这里：Dream 专属站点在根路径，DreamAI 同域在 `/ai`。**

[![Website](https://img.shields.io/badge/live-liguijiang.com-38BDF8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://liguijiang.com)
[![DreamAI](https://img.shields.io/badge/DreamAI-%2Fai-6EE7F9?style=for-the-badge&logo=openai&logoColor=white)](https://liguijiang.com/ai/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-005571?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![License](https://img.shields.io/badge/License-MIT-7FD8C4?style=for-the-badge)](LICENSE)

</div>

---

## ✦ 现在打开 liguijiang.com 是什么

**根路径 `/` 就是原来的 Dream 专属站点**（按 YXL 旧版原样恢复：暖色开发者横幅、动态视频壁纸、云音乐播放器、今日一句、照片墙、说说、文章、Live2D 看板娘、3D 学院、天际线……），页面里的主人信息全部换成 Dream 自己：

- 名字：**李贵江 / Dream**
- 头像：**图三的白发动漫形象**（不再使用真人照片；开发者页、首页、公告、留言、关于页统一）
- 内容：Dream 自己的文章（6 篇）、说说（8 条）、相册（3 个 / 14 张）、留言（4 条）、简介、开发者档案、项目与 3DGS 学院介绍
- 她原来的照片、生日内容、留言、Live2D 角色以外的个人资料都不在新站里（旧站完整备份在私有 YXL 仓库，见 [docs/BACKUP-YXL.md](docs/BACKUP-YXL.md)）

**DreamAI 就在同一个域名的 `/ai`**：

- 首页第一屏的暖色横幅 → `和 Dream AI 聊聊`
- 导航栏右侧 **Dream AI** 按钮
- 直接访问 [liguijiang.com/ai](https://liguijiang.com/ai/)（对话、工作模式、深度思考、桌面版下载、文档）

> 没有第二个域名，没有 `/dream` 子路径（旧 `/dream`、`/yxl` 都已 301 回到根路径）。

| 地址 | 内容 | 技术 |
| --- | --- | --- |
| **`liguijiang.com/`** | **Dream · 专属站点**（恢复原版视觉的个人主页） | Next.js 16 + React 19 + Tailwind 4 + FastAPI |
| **`liguijiang.com/ai/`** | **DreamAI** · 流式对话 / 工作模式 / 深度思考 / 语音 / 桌面端 | 原生 Web + FastAPI + SSE |
| `liguijiang.com/skyline-express` | Skyline Express · 4 分 16 秒实时 3D 轻轨（1:1 原作 · Qiuzizhao） | Three.js / WebGL 2 |
| `liguijiang.com/academy` | 3DGS 学院 · 704 万高斯点重建 K2 信息学院 3 楼 | 3D Gaussian Splatting |
| `liguijiang.com/docs.html`、`/download.html` | DreamAI 文档 / 桌面版下载 | 静态 |
| `liguijiang.com/lgj/`、`/lsl/` | 备赛站 / 刷题工具与实验平台 | 静态 |
| `/dream`、`/yxl` | 301 → `/`（旧链接自动回家） | Nginx |

---

## ✦ 界面预览（恢复后的原版视觉）

<table>
<tr>
<td width="50%"><img src="docs/screenshots/root-home.webp" alt="Dream 专属站点首页"><br><sub><b>首页</b> · 原版暖色开发者横幅 + 动态壁纸 + 云音乐 + 照片墙（DreamAI 入口就在横幅里）</sub></td>
<td width="50%"><img src="docs/screenshots/dreamai.webp" alt="DreamAI /ai"><br><sub><b>DreamAI</b> · 同域 <code>/ai</code>，界面与功能保持原样</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/projects.webp" alt="项目"><br><sub><b>项目</b> · LGJ / DreamAI / Skyline / 3DGS 学院</sub></td>
<td width="50%"><img src="docs/screenshots/photowall.webp" alt="照片墙"><br><sub><b>照片墙</b> · Skyline / 3DGS 学院 / DreamAI 相册</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/developer.webp" alt="开发者档案"><br><sub><b>开发者档案</b> · 新头像（图三）+ DreamAI 企划</sub></td>
<td width="50%"><img src="docs/screenshots/skyline.webp" alt="Skyline Express"><br><sub><b>驶向天际线</b> · 3D 旅程落地页（保留 1:1 原作署名）</sub></td>
</tr>
</table>

<img src="docs/screenshots/mobile.webp" alt="手机端首页" width="30%"> <img src="docs/screenshots/skyline-mobile.webp" alt="Skyline 手机轻享版" width="65%">

---

## ✦ 架构

```text
                          https://liguijiang.com
                                   │
                     ┌─────────────┴──────────────┐
                     │            Nginx            │
                     └──────┬──────────────┬──────┘
                            │              │
              /  /posts  /projects ...     │   /ai  /ai/api  /assets  /docs.html
                            ▼              │             ▼
   ┌──────────────────────────────┐        │   ┌─────────────────────────────┐
   │ Dream 专属站点（Next.js 16）   │        │   │ DreamAI（根静态 web/）       │
   │ 3003 · 根路径 · 无 basePath    │        │   │ /ai/index.html + /api → 8010│
   │ API /api → 8001               │        │   │ systemd dreamai-web          │
   │ /uploads /admin → 8001        │        │   └─────────────────────────────┘
   │ /images /videos /live2d       │        │
   │ /skyline-express → alias      │        │
   └──────────────────────────────┘        │
                            │              │
                            ├── /lgj/  → sites/lgj  (备赛站)
                            ├── /lsl/  → sites/lsl  (刷题工具 / 实验平台)
                            ├── /api/  → 127.0.0.1:8001  (Dream 专属站点 FastAPI)
                            ├── /ai/api/ → 127.0.0.1:8010 (DreamAI FastAPI)
                            └── /dream, /yxl → 301 /
```

| 进程 | 端口 | 托管 | cwd |
| --- | --- | --- | --- |
| Dream 专属站点（Next.js） | `127.0.0.1:3003` | PM2 `lgj-frontend` | `/www/wwwroot/lgj/space` |
| Dream 专属站点 API（FastAPI） | `0.0.0.0:8001` | PM2 `lgj-backend` | `/www/wwwroot/lgj/backend` |
| DreamAI（FastAPI + 静态 web） | `127.0.0.1:8010` | systemd `dreamai-web` | `/www/wwwroot/liguijiang.com` |

**关键路径**：`/api/` 属于个人站（8001），`/ai/api/` 属于 DreamAI（8010）；`/assets/`、`/docs.html`、`/download.html`、`/changelog.html` 是 DreamAI 静态资源；`/images/`、`/videos/`、`/live2d/`、`/skyline-express/` 由 Nginx 直供 `space/public/`。

本地开发：`space/` 根路径运行（`npm run dev` → `http://localhost:3000/`）；DreamAI 在 `ai/` + `web/`；静态资源 `web/assets` 仍按 `/assets/` 引用。详见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) 与 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

---

## ✦ 仓库结构

```text
LGJ/
├── web/                    # DreamAI 静态前端（现挂在 /ai/；assets/docs/download 仍按根路径引用）
│   ├── ai/index.html       # DreamAI 页面（API 已指向 /ai/api）
│   └── assets/js/app.js    # API base 已改为 /ai/api/
├── ai/                     # DreamAI FastAPI 后端（app/、deploy/、README、requirements）
├── space/                  # Dream 专属站点（恢复原版 YXL 视觉的 Next.js 16 源码）
│   ├── app/                # 首页 / 文章 / 说说 / 留言 / 照片墙 / 项目 / 学院 / 天际线 / 开发者…
│   ├── components/         # 原版组件（开发者横幅、云音乐、Live2D 看板娘、首页卡片…）
│   ├── data/               # Dream 的开发者档案、项目与回退内容
│   └── public/
│       ├── live2d/         # 原版 Live2D 看板娘（213.9 MB，从 YXL 备份恢复）
│       ├── videos/         # 原版动态壁纸 bg1–bg8（2.8 MB）
│       ├── images/         # academy / developer / dream（新头像与 DreamAI、Skyline 图集）
│       └── skyline-express/ # 3D 体验（优化后的 HTML、配乐、贴图）
├── backend/                # Dream 专属站点 FastAPI + Vue 后台 dist + seed_dream.py
├── sites/                  # /lgj（备赛站）与 /lsl（刷题工具 / 实验平台）
├── deploy/
│   ├── nginx/liguijiang.com.conf   # 线上最终 Nginx 配置（根路径 + /ai + 旧地址 301）
│   ├── nginx/root-dream-space.css  # DreamAI 首页的 Dream 入口样式（/assets/css）
│   └── pm2.sh                       # lgj-backend / lgj-frontend
├── scripts/
│   ├── build-space.py      # UTF-8-safe 构建 + 打包（输出 .tmp/root-next.tgz）
│   ├── deploy-space.sh     # 服务器解包部署
│   ├── init-db.py / seed-space.py / start-backend.sh
├── docs/
│   ├── ARCHITECTURE.md · DEPLOYMENT.md · BACKUP-YXL.md
│   └── screenshots/
├── LICENSE · README.md
```

> 不纳入版本控制：`node_modules`、`.next*`、`.env`、`uploads/` 实际内容、`web/downloads/` 桌面安装包（610 MB，线上仍可下载）。

---

## ✦ 这次恢复/替换了什么

**原封不动保留**（来自 YXL 原版）：

- 整套页面布局与视觉：暖色开发者横幅、玻璃卡片、动态视频壁纸、配色（`#5ee0d6 / #6aa8ff / #a78bfa / #c9d8f2`）
- 全部组件：云音乐播放器（原歌单）、今日一句、照片墙轮播、文章 / 说说轮播、站点仪表盘、开发者公告信、公告留言板、Live2D 看板娘、3D 学院、Skyline、小说 / 收藏夹 / 花园 / 音乐 / 归档 / 友链…
- 路由与交互习惯：`/posts`、`/moments`、`/photowall`、`/skyline-express`…（不再有 `/dream` 前缀）

**替换成 Dream 的**：

- 站名 `YXL · 专属站点` → `Dream · 专属站点`；徽标 `YXL` → `Dream`；`© 2026 Dream`
- 头像 → 图三白发动漫形象（`/images/dream/avatar-dream.jpg`，同时覆盖 `images/developer/avatar-real.jpg` 与 `avatar-moe.jpg`，不再用真人照片）
- 关于 / 开发者档案 / 项目 / 公告信 / 文章 / 说说 / 相册 / 留言 / 站点配置 / SEO 全部换成 Dream 的版本
- 原版中的「剧情 RPG 企划」→ **DreamAI 通用智能体**（开发者页、公告弹窗、首页横幅统一）
- 首页横幅新增 **DreamAI 入口**；导航新增 **Dream AI** 按钮（同域 `/ai/`）
- 原「她的日常」等个人相册、个人照片与文字 → Dream 的 Skyline / 3DGS 学院 / DreamAI 图集与 Dream 内容

**技术调整**：

- 根路径部署：`basePath / assetPrefix` 移除；`apiBaseUrl` 置空（`/api`）；`admin` → `/admin`；`uploads` → `/uploads`；`images` → `/images`
- DreamAI 从根路径移到 `/ai/`；`/api/` 前缀改为 `/ai/api/`（`app.js` 内 6 处请求），`/docs.html`、`/download.html` 等静态文件保留在根静态目录
- Nginx 路由重写、`/dream` 与 `/yxl` 301 回根路径；`/lgj`、`/lsl` 保持原样
- 数据：MySQL `Dream-LGJ` 重新灌入 Dream 内容（6 文章 / 8 说说 / 3 相册 14 图 / 4 留言 / 1 公告）；所有图片 URL 改为 `/images/...`；旧 YXL 数据库仍只在私有备份仓库

---

## ✦ 子项目

### DreamAI — 通用智能体（`/ai/`）

- SSE 流式对话、对话 / 工作双模式、深度思考、风格预设、附件阅读、语音输入、会话管理、Markdown + 代码高亮、双主题、移动端适配
- 默认免费模型，可自带 DeepSeek Key；API Key 仅在服务器 `.env`
- 源码：`web/` + `ai/`；原仓库 [DreamAI](https://github.com/Li-Guijiang/DreamAI)

### Skyline Express — 驶向天际线（`/skyline-express`）

- 原作 [Qiuzizhao/skyline-express](https://github.com/Qiuzizhao/skyline-express)，**保留 1:1 原作署名**；
- 本站做的集成与优化：19 MB 单文件拆分（配乐按需、贴图外置，HTML 2.73 MB gzip）、**Pointer Lock 自由探索**（左键锁定 / 再点或 Esc 解锁）、**手机轻享版**（实机巡游秒开 + 切完整 3D）、手机 3D 降载（1× 渲染 / 1024 阴影 / 421 KB 贴图）
- 落地页 `/skyline-express`，3D 体验 `/skyline-express/play/`

### 3DGS 学院（`/academy`）

- 704 万高斯点重建 K2 信息学院 3 楼，浏览器内漫游；图片 `space/public/images/academy/`

---

## ✦ 数据、备份与隐私

- 本仓库 **不包含** 旧 YXL 的任何个人数据（她的照片、留言、数据库、密钥）；Dream 站点是新的 Dream 内容 + 新头像。
- **YXL 原站已完整备份并从服务器删除**：私有仓库 `Li-Guijiang/YXL`，分支 `backup/full-site-2026-12-20`，tag `yxl-server-backup-2026-12-20`，2,478 文件 / 约 272 MiB，MySQL 20 表 1,122 行恢复校验通过，含 `RESTORE.md`。详见 [docs/BACKUP-YXL.md](docs/BACKUP-YXL.md)。
- 旧 `/yxl` 与上一版 `/dream` 链接现在都 301 回根路径；`/lgj`、`/lsl` 仍可访问。
- 本仓库不包含 `.env`、数据库密码、管理员口令、访客数据；`backend/uploads/` 为空目录占位。

---

## ✦ 致谢 & License

- **Skyline Express 原作**：[Qiuzizhao](https://github.com/Qiuzizhao)（原仓库 `Qiuzizhao/skyline-express`）。页面保留「1:1 原作 · Qiuzizhao」署名；内置 Three.js 的 MIT 许可声明随原文件保留。
- **DreamAI**：李贵江（Dream），[DreamAI 仓库](https://github.com/Li-Guijiang/DreamAI)。
- 其他第三方库版权归各自作者；Vue 管理后台基于 Vue 3 / Element Plus 等开源项目构建。
- 本仓库代码以 **MIT License** 发布（见 [LICENSE](LICENSE)）；原 YXL 备份与第三方素材除外。

<div align="center">

**[liguijiang.com](https://liguijiang.com) · [DreamAI](https://liguijiang.com/ai/) · [LGJ](https://github.com/Li-Guijiang/LGJ)**

<sub>把想法做成能跑的东西，再把它认真记录下来。 · Dream · 2026</sub>

</div>
