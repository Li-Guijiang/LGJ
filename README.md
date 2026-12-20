<div align="center">

<img src="docs/assets/banner.svg" alt="Dream Space · 梦境空间 — 动态横幅" width="100%">

<img src="docs/assets/typing.svg" alt="项目标语轮播" width="100%">

[![Website](https://img.shields.io/badge/live-liguijiang.com-38BDF8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://liguijiang.com)
[![DreamAI](https://img.shields.io/badge/DreamAI-%2Fai-6EE7F9?style=for-the-badge&logo=openai&logoColor=white)](https://liguijiang.com/ai/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-005571?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![License](https://img.shields.io/badge/License-MIT-7FD8C4?style=for-the-badge)](LICENSE)

<img src="docs/assets/live.svg" alt="站点在线状态" height="34">

<sub>一个域名，全部都在这里：Dream Space（梦境空间）在根路径，DreamAI 同域在 `/ai`，全站悬浮窗随时可问。</sub>

</div>

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 01 · 现在打开 liguijiang.com 是什么

**根路径 `/` = Dream Space · 梦境空间**：版式、暖色气质、动态视频壁纸、云音乐播放器、今日一句、照片墙、文章 / 说说、3D 学院场景、Skyline 天际线等**按原版 YXL 原样恢复**；主人信息、内容、品牌换成 Dream 的：

- 站名：**Dream Space · 梦境空间**（Logo：`Dream Space`，欢迎页：`Dream Space · 梦境空间`）
- 主人：**Dream**（`@LiGuijiang`）；真实姓名 **李贵江** 只保留在 **开发者档案页 `/developer`**（开发者信息例外），其他页面一律不出现
- 头像：**图三的白发动漫形象**（`/images/dream/avatar-dream.jpg`；开发者页 / 首页 / 公告 / 留言 / 关于统一，不再用真人照片）
- 没有 Live2D 小人：原版 Live2D 看板娘及其 213.9 MB 资源已**全部移除**
- 学院页标题就是 **「3D 学院场景」**

**DreamAI 更显眼 + 可随时用**：

1. **首页第一屏 DreamAI 主视觉**：深蓝星空卡片、DreamAI 图标与徽标、产品标语、3 个快捷提问、**直接提问输入框**；发问即打开悬浮窗并自动发送，也可点 `打开完整 DreamAI` 去 `/ai/`
2. **全站右下角 DreamAI 悬浮小窗**：任何页面都能打开，直接流式对话（`/ai/api/chat` SSE）、快捷建议、新对话、完整版入口、错误提示；手机端图标更紧凑
3. **导航栏 Dream AI 按钮**：渐变高亮胶囊，点击直达 `/ai/`（移动菜单同样高亮）
4. 完整 DreamAI 应用：`https://liguijiang.com/ai/`（对话 / 工作模式 / 深度思考 / 语音 / 文档 / 桌面端下载）

> 说明：没有第二个域名；`/dream` 已 301 回根路径；**`/yxl` 已恢复为杨小丽原站**（独立 Next 3001 + FastAPI 8000 + wish 3002，数据来自私有备份，详见 [docs/BACKUP-YXL.md](docs/BACKUP-YXL.md)）。`/lgj/`、`/lsl/` 保持原样。

| 地址 | 内容 | 技术 |
| --- | --- | --- |
| **`liguijiang.com/`** | **Dream Space · 梦境空间**（恢复原版视觉的个人站） | Next.js 16 + React 19 + Tailwind 4 + FastAPI |
| **`liguijiang.com/ai/`** | **DreamAI** · 流式对话 / 工作模式 / 深度思考 / 语音 / 桌面端 | 原生 Web + FastAPI + SSE |
| 任意页面右下角 | **DreamAI 悬浮窗**（流式对话，直连 `/ai/api/chat`） | React 客户端组件 |
| `liguijiang.com/skyline-express` | Skyline Express · 4 分 16 秒实时 3D 轻轨（1:1 原作 · Qiuzizhao） | Three.js / WebGL 2 |
| `liguijiang.com/academy` | **3D 学院场景** · 704 万高斯点重建 K2 信息学院 3 楼 | 3D Gaussian Splatting |
| `/docs.html`、`/download.html` | DreamAI 文档 / 桌面版下载 | 静态 |
| `/lgj/`、`/lsl/` | 备赛站 / 刷题工具与实验平台 | 静态 |
| **`liguijiang.com/yxl`** | **杨小丽原站（YXL · 专属站点）已恢复**：文章 / 照片墙 / 留言 / 学院 / 音乐 / wish / 原后台 | Next.js 3001 + FastAPI 8000 + wish 3002 |
| `/dream` | 301 → `/`（上一版子路径旧链接） | Nginx |

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 02 · 技术栈星图

<div align="center">

<img src="docs/assets/orbit.svg" alt="技术栈轨道图" width="620">

</div>

中心为同域双应用入口（`/` 与 `/ai`），环绕节点对应站点实际使用的技术：

1. **Next.js 16 + React 19 + Tailwind 4**：Dream Space 前端，根路径承载，无 basePath
2. **FastAPI 0.115**：Dream Space API（8001）与 DreamAI 后端（8010）双进程
3. **SSE**：`/ai/api/chat` 流式对话，悬浮窗与完整版共用后端与限流额度
4. **Three.js / WebGL 2**：Skyline Express 4 分 16 秒实时 3D 轻轨
5. **3D Gaussian Splatting**：704 万高斯点重建的 3D 学院场景
6. **Nginx**：统一入口与路由，`/dream` 301 回根；`/yxl` 反代恢复后的 YXL 原站（Next 3001 + FastAPI 8000 + wish 3002）

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 03 · 界面预览

<table>
<tr>
<td width="50%"><img src="docs/screenshots/root-home.webp" alt="Dream Space 首页"><br><sub><b>首页</b> · 第一屏 DreamAI 主视觉 + 直接提问 + 右下角悬浮窗（原版壁纸 / 音乐 / 组件保留）</sub></td>
<td width="50%"><img src="docs/screenshots/dreamai-widget.webp" alt="DreamAI 悬浮窗"><br><sub><b>DreamAI 悬浮窗</b> · 任意页面随时对话，流式输出</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/dreamai.webp" alt="DreamAI /ai"><br><sub><b>DreamAI 完整版</b> · 同域 <code>/ai</code></sub></td>
<td width="50%"><img src="docs/screenshots/academy.webp" alt="3D 学院场景"><br><sub><b>3D 学院场景</b> · 标题不再带人名，Live2D 小人已移除</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/projects.webp" alt="项目"><br><sub><b>项目</b> · LGJ / DreamAI / Skyline / 3D 学院场景</sub></td>
<td width="50%"><img src="docs/screenshots/photowall.webp" alt="照片墙"><br><sub><b>照片墙</b> · Skyline / 3D 学院场景 / DreamAI 相册</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/developer.webp" alt="开发者档案"><br><sub><b>开发者档案</b> · 唯一保留真实姓名「李贵江」的开发者信息页</sub></td>
<td width="50%"><img src="docs/screenshots/skyline.webp" alt="Skyline Express"><br><sub><b>驶向天际线</b> · 3D 旅程落地页（保留 1:1 原作署名）</sub></td>
</tr>
</table>

<p align="center">
<img src="docs/screenshots/mobile.webp" alt="手机端首页" width="30%"> <img src="docs/screenshots/skyline-mobile.webp" alt="Skyline 手机轻享版" width="65%">

### 杨小丽原站已恢复 · `liguijiang.com/yxl`

<img src="docs/screenshots/yxl-restored.webp" alt="杨小丽原站恢复后首页">

> 从私有仓库 `Li-Guijiang/YXL` 的 `backup/full-site-2026-12-20` 快照恢复：原 Next 前端（`basePath=/yxl`，build `b4kHjw-IlY_5gjoTJd1-i`）、FastAPI 后端、wish 许愿站、MySQL `Dream-Space`（20 表 / 1,122 行）与 Nginx `/yxl` 路由；她原来的照片、头像、文章、留言、音乐、Live2D 都回来了。原后台账号/密码仍为备份中的原值（bcrypt，无明文）；旧 `photo_admin_session` 46 条已清空。
</p>

<p align="center">
<sub>动态预览：Skyline Express 轻轨驶过天际线（动画演示）</sub><br>
<img src="docs/assets/skyline.svg" alt="Skyline Express 动画" width="700">
</p>

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 04 · 架构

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
   │ Dream Space（Next.js 16）      │        │   │ DreamAI（根静态 web/）       │
   │ 3003 · 根路径 · 无 basePath    │        │   │ /ai/index.html + /api → 8010│
   │ API /api → 8001               │        │   │ systemd dreamai-web          │
   │ 首页 Hero + 全站悬浮窗          │        │   └─────────────────────────────┘
   │ /uploads /admin → 8001        │        │
   │ /images /videos → alias       │        │
   │ /skyline-express → alias      │        │
   └──────────────────────────────┘        │
                            │              │
                            ├── /lgj/  → sites/lgj  (备赛站)
                            ├── /lsl/  → sites/lsl  (刷题工具 / 实验平台)
                            ├── /api/  → 127.0.0.1:8001  (Dream Space FastAPI)
                            ├── /ai/api/ → 127.0.0.1:8010 (DreamAI FastAPI · SSE)
                            ├── /dream → 301 /
                            ├── /yxl → 127.0.0.1:3001 (YXL 原站 · basePath /yxl)
                            ├── /yxl/api/ → 127.0.0.1:8000 (YXL FastAPI · DB Dream-Space)
                            ├── /yxl/wish/ → 127.0.0.1:3002 (wish 许愿站)
                            └── /assets/ /docs.html /download.html → DreamAI 静态
```

> 说明：悬浮窗直接请求同源 `/ai/api/chat`（SSE），不另起服务、不复制 API Key；与 `/ai/` 主应用共用 DreamAI 后端与限流额度。

| 进程 | 端口 | 托管 | cwd |
| --- | --- | --- | --- |
| Dream Space（Next.js） | `127.0.0.1:3003` | PM2 `lgj-frontend` | `/www/wwwroot/lgj/space` |
| Dream Space API（FastAPI） | `0.0.0.0:8001` | PM2 `lgj-backend` | `/www/wwwroot/lgj/backend` |
| DreamAI（FastAPI + 静态 web） | `127.0.0.1:8010` | systemd `dreamai-web` | `/www/wwwroot/liguijiang.com` |
| **YXL 原站**（Next.js 16 · 杨小丽） | `127.0.0.1:3001` | PM2 `yxl-frontend` | `/www/wwwroot/yxl/Kirameku` |
| **YXL 原站 API**（FastAPI） | `0.0.0.0:8000` | PM2 `yxl-backend` | `/www/wwwroot/yxl/Kirameku-backend` |
| **YXL wish 许愿站**（Node） | `0.0.0.0:3002` | PM2 `yxl-wish` | `/www/wwwroot/yxl/wish` |

**关键路径**：`/api/` → 个人站 8001；`/ai/api/` → DreamAI 8010；`/assets/`、`/docs.html`、`/download.html`、`/changelog.html` → DreamAI 静态；`/images/`、`/videos/`、`/skyline-express/` → Nginx 直供 `space/public/`。**Dream Space 的 `/live2d/` 已删除**。YXL 原站全部在 `/yxl` 前缀下：`/yxl/api/` → 8000、`/yxl/uploads/` → 8000、`/yxl/admin/` → 8000、`/yxl/wish/` → 3002，`/yxl/images|videos|live2d|skyline-express` → YXL 自己的 `Kirameku/public/`。

详见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) 与 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 05 · 仓库结构

```text
LGJ/
├── web/                    # DreamAI 静态前端（挂在 /ai/；assets/docs/download 仍在根静态目录）
│   ├── ai/index.html       # API 指向 /ai/api；作者署名 Dream / LiGuijiang
│   └── assets/js/app.js    # API base 已改为 /ai/api/
├── ai/                     # DreamAI FastAPI 后端（app/、deploy/、README、requirements）
├── space/                  # Dream Space 前端（恢复原版 YXL 视觉的 Next.js 16 源码）
│   ├── components/
│   │   ├── home/DeveloperSpotlight.tsx     # 首页第一屏 DreamAI 主视觉（快捷提问 + 输入框）
│   │   ├── widgets/DreamAIFloating.tsx     # 全站 DreamAI 悬浮窗（SSE 流式对话）
│   │   ├── home/ProfileCard.tsx            # Dream · @LiGuijiang
│   │   └── layout/Navbar.tsx               # Dream Space logo + 高亮 Dream AI 按钮
│   ├── data/               # Dream 的开发者档案、项目与回退内容
│   └── public/
│       ├── videos/         # 原版动态壁纸 bg1–bg8（2.8 MB）
│       ├── images/         # academy / developer / dream（图三头像与 DreamAI、Skyline 图集）
│       └── skyline-express/ # 3D 体验（优化后的 HTML、配乐、贴图）
├── backend/                # Dream Space FastAPI + Vue 后台 dist + seed_dream.py
├── sites/                  # /lgj（备赛站）与 /lsl（刷题工具 / 实验平台）
├── deploy/
│   ├── nginx/liguijiang.com.conf   # 线上最终 Nginx 配置（无 /live2d/）
│   └── pm2.sh                       # lgj-backend / lgj-frontend
├── scripts/
│   ├── build-space.py      # UTF-8-safe 构建 + 打包（.tmp/root-next.tgz）
│   ├── deploy-space.sh     # 服务器解包部署
│   ├── init-db.py / seed-space.py / start-backend.sh
├── docs/
│   ├── ARCHITECTURE.md · DEPLOYMENT.md · BACKUP-YXL.md
│   ├── screenshots/        # 静态界面预览
│   └── assets/             # README 动画素材（SVG：banner / typing / divider / orbit / live / skyline）
├── LICENSE · README.md
```

> 说明：不纳入版本控制：`node_modules`、`.next*`、`.env`、`uploads/` 实际内容、`web/downloads/` 桌面安装包（610 MB，线上仍可下载）。`public/live2d/` 已随 Live2D 移除而删除（原件在私有 YXL 备份仓库）。

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 06 · 这一版的改动（v1.2）

**去掉 / 改名**

1. **移除 · Live2D 看板娘全部移除**：组件、样式、`public/live2d/` 213.9 MB 资源、Nginx `/live2d/` 路由、文档描述全部清掉
2. **更名 · 品牌**：`Dream 专属站点` → **Dream Space · 梦境空间**（标题 / Logo / 欢迎页 / 页脚 / 项目名 / 文章 / 数据库站点配置）
3. **更名 · 学院页**：`Dream 的 3D 学院场景` → **3D 学院场景**；`3DGS 学院实景` 相关公开文案统一为「3D 学院场景」
4. **更名 · 真实姓名**：**只在开发者档案页 `/developer` 保留「李贵江」**；首页、关于、个人卡片、文章、说说、留言、图片说明、项目、公告、DreamAI 页面与 AI 人格全部改成 **Dream / LiGuijiang**（AI 现在会回答“由 Dream 独立研发的 Dream AI”）
   - 首页个人卡片：`Dream @LiGuijiang`（原来显示“李贵江”）
   - **管理员账号（照片墙登录弹窗 + `/admin/` 管理后台）统一为 `LGJ`**；密码只以 bcrypt 哈希形式保存在服务器 `.env` / 数据库，不写入仓库正文。后台登录页的密码格式校验也已放宽（支持 6 位数字），并设置了可通过旧校验规则的当前密码
   - DreamAI 页面作者署名、`OWNER_NAME` 人格配置同步为 Dream / LiGuijiang；私人主人档案不动

**新增 DreamAI 存在感**

1. **新增 · 首页第一屏 DreamAI Hero**：深蓝星空卡片（图标、徽标、标语、快捷提问、直接输入框），不再只是一个小横幅
2. **新增 · DreamAI 悬浮窗**（全站）：右下角常驻按钮 → 400×640 聊天窗，支持 SSE 流式输出、快捷提问、新对话、错误提示、完整版 `/ai/` 入口；手机端自动变成全宽大窗、按钮变成圆形图标
3. **调整 · 导航栏 Dream AI** 改为 sky→cyan→indigo 渐变大按钮（桌面 + 移动菜单），并保留 `/ai/` 直达
4. **联动 · 首页快捷提问 / 输入框** → 自动打开悬浮窗并发送问题（无需跳页）

**保留**

1. 原版 YXL 的布局、暖色气质、动态视频壁纸、云音乐（原歌单）、今日一句、照片墙、开发者公告信、3D 学院、Skyline、文章 / 说说 / 留言 / 小说 / 收藏夹 / 花园 / 归档 / 音乐 / 友链…
2. Skyline Express 的「1:1 原作 · Qiuzizhao」署名与 Three.js MIT 声明
3. 同域结构：`/` Dream Space，`/ai/` DreamAI；`/yxl` 杨小丽原站（已恢复）；`/dream` → 301 `/`；`/lgj/`、`/lsl/` 不变
4. 图三头像、Dream 的 6 篇文章 / 8 条说说 / 3 个相册 14 张图 / 4 条留言

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 07 · 数据、备份与隐私

1. 本仓库 **不包含** 旧 YXL 的任何个人数据（她的照片、留言、数据库、密钥）；Dream Space 是新的 Dream 内容 + 图三头像。
2. 旧 YXL 原站完整备份在私有仓库 `Li-Guijiang/YXL`：分支 `backup/full-site-2026-12-20`，tag `yxl-server-backup-2026-12-20`，2,478 文件 / 约 272 MiB，数据库 20 表 1,122 行恢复校验通过，见 [docs/BACKUP-YXL.md](docs/BACKUP-YXL.md)。**2026-12-20 晚已按用户要求恢复上线至 `/yxl`**（Next build `b4kHjw-IlY_5gjoTJd1-i`；`Dream-Space` 20 表 / 1,122 行；YXL 旧管理员会话 46 条已清空）；`/dream` 仍 301 回根。YXL 源码与素材只存在服务器 `/www/wwwroot/yxl` 与私有备份仓库，不并入本公开仓库。
3. 真实姓名「李贵江」仅存在：开发者档案页（公开）、后台管理员资料 / 私人主人档案（非公开）；其他所有公开文案均为 Dream / LiGuijiang。
4. 本仓库不包含 `.env`、数据库密码、管理员口令、访客数据。

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

## 08 · 致谢与 License

1. **Skyline Express 原作**：[Qiuzizhao](https://github.com/Qiuzizhao)（`Qiuzizhao/skyline-express`）。页面保留「1:1 原作 · Qiuzizhao」署名；内置 Three.js MIT 声明随原文件保留。
2. **DreamAI**：Dream（LiGuijiang），[DreamAI 仓库](https://github.com/Li-Guijiang/DreamAI)。
3. 其他第三方库版权归各自作者；Vue 管理后台基于 Vue 3 / Element Plus 等开源项目构建。
4. 本仓库代码以 **MIT License** 发布（见 [LICENSE](LICENSE)）；原 YXL 备份与第三方素材除外。

<img src="docs/assets/divider.svg" alt="分隔线" width="100%">

<div align="center">

**[liguijiang.com](https://liguijiang.com) · [DreamAI](https://liguijiang.com/ai/) · [LGJ](https://github.com/Li-Guijiang/LGJ)**

<sub>Dream Space · 梦境空间 — 把想法做成能跑的东西，再把它认真记录下来。 · 2026</sub>

</div>
