// 开发者档案 · 数据快照（来源：GitHub API，2026-12 更新）
// GitHub: https://github.com/Li-Guijiang
// 资料有变化时改这里即可，页面与公告共用同一份数据。

export interface DevProject {
  name: string;
  desc: string;
  lang: string;
  stars: number;
  forks: number;
  url: string;
}

export interface DevSkillGroup {
  icon: "code" | "server" | "data" | "palette" | "spark";
  title: string;
  items: string[];
}

export const developer = {
  name: "李贵江",
  nickname: "Dream",
  handle: "Li-Guijiang",
  letter: "D",
  role: "全栈开发者 · AI 应用 · 数据与 3D",
  tagline: "把想法做成能跑的东西。",
  avatar: "/images/dream/avatar-dream.jpg",
  avatarMoe: "/images/dream/avatar-dream.jpg",
  github: "https://github.com/Li-Guijiang",
  dreamAiUrl: "/ai/",
  qq: "599575094",
  wechat: "BlueArchive46BA",
  joinedGithub: "2025 年 8 月",
  repoCount: 20,
  totalStars: 28,
  siteCommits: 140,
  languages: ["ASP.NET", "CSS", "Jupyter Notebook", "Python", "TypeScript", "Vue"],
  intro: [
    "一名还在路上的全栈开发者。喜欢把一个模糊的念头，一点点变成能被打开、被使用、被记住的东西。",
    "从 Python 自动化、视觉检测，到 Spring / FastAPI 后端、Next.js 全栈，再到三维重建与 AI 应用，我习惯边做边学，把每个项目、每次需求都当成一次真实的练习。",
    "Dream Space 是我长期维护的个人空间：把作品、记录和正在做的事放在同一个地方，也把 DreamAI、Skyline Express 与 3D 学院场景串成一条清晰的线。",
  ],
  now: [
    "持续打磨 DreamAI 与 LGJ 统一站",
    "为 Dream Space 做体验与性能优化",
    "探索 AI 应用与 3D 场景的结合",
    "整理 Skyline Express 与 3D 学院场景项目",
  ],
  skillGroups: [
    {
      icon: "code",
      title: "前端 & 交互",
      items: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Framer Motion", "响应式与动效设计"],
    },
    {
      icon: "server",
      title: "后端 & 运维",
      items: ["Node.js", "Python / FastAPI", "MySQL", "Nginx", "PM2 / 宝塔", "Linux 服务器"],
    },
    {
      icon: "data",
      title: "数据 & 算法",
      items: ["Pandas / NumPy", "OpenCV", "YOLOv8", "爬虫与清洗", "GA / PSO / ACO", "SQL"],
    },
    {
      icon: "palette",
      title: "3D & 设计",
      items: ["Blender", "3DGS 实景扫描", "Photoshop", "Premiere", "界面与视觉", "动效设计"],
    },
  ] as DevSkillGroup[],
  projects: [
    {
      name: "LGJ",
      desc: "liguijiang.com 的统一站工程：根路径是恢复原版设计的个人空间，DreamAI 同域在 /ai，Skyline Express 与 3DGS 学院作为体验接入。",
      lang: "TypeScript",
      stars: 1,
      forks: 0,
      url: "https://github.com/Li-Guijiang/LGJ",
    },
    {
      name: "DreamAI",
      desc: "通用 AI 助手项目：让每个人都能清晰地思考、自由地创造，并保持对世界的好奇。",
      lang: "Python",
      stars: 4,
      forks: 3,
      url: "https://github.com/Li-Guijiang/DreamAI",
    },
    {
      name: "skyline-express",
      desc: "Skyline Express 的 1:1 镜像仓库与展示入口，保留原作者 Qiuzizhao 的完整署名。",
      lang: "HTML",
      stars: 0,
      forks: 0,
      url: "https://github.com/Li-Guijiang/skyline-express",
    },
    {
      name: "CyberLife",
      desc: "八肢体仿生平台：步态生成、BCI / IMU 融合、全景视觉与 FEC 鲁棒传输。",
      lang: "Python",
      stars: 3,
      forks: 1,
      url: "https://github.com/Li-Guijiang/CyberLife",
    },
    {
      name: "Dream-Space",
      desc: "Dream-Space 的开源雏形：一个持续生长的个人数字空间实验。",
      lang: "TypeScript",
      stars: 2,
      forks: 0,
      url: "https://github.com/Li-Guijiang/Dream-Space",
    },
    {
      name: "fire-smoke-detection-yolov8",
      desc: "基于 YOLOv8 的火焰与烟雾实时检测（Ultralytics + OpenCV + cvzone）。",
      lang: "Python",
      stars: 0,
      forks: 0,
      url: "https://github.com/Li-Guijiang/fire-smoke-detection-yolov8",
    },
    {
      name: "SmartManufacturing",
      desc: "智能制造管理平台：智能工厂运营、数字化产线与数据管理。",
      lang: "Python",
      stars: 1,
      forks: 0,
      url: "https://github.com/Li-Guijiang/SmartManufacturing",
    },
    {
      name: "fanzha-ai",
      desc: "国家反诈 AI API → OpenAI 兼容格式的反向代理服务（仅学习用途）。",
      lang: "Python",
      stars: 3,
      forks: 1,
      url: "https://github.com/Li-Guijiang/fanzha-ai",
    },
    {
      name: "TSP · GA / PSO / ACO",
      desc: "用遗传算法、粒子群、蚁群算法求解旅行商问题，并做性能对比研究。",
      lang: "Python",
      stars: 2,
      forks: 0,
      url: "https://github.com/Li-Guijiang/Optimization-and-Performance-Comparison-of-TSP-Using-GA-PSO-and-ACO",
    },
  ] as DevProject[],
  siteTech: [
    "Next.js 16（App Router）+ React 19 + TypeScript，整站就在根路径，DreamAI 挂在 /ai",
    "FastAPI + SQLModel + MySQL 提供留言、动态、相册与后台能力",
    "Nginx 反代 + PM2 守护，在 1.8 GB 小内存服务器上做低内存构建与部署",
    "照片墙支持相册管理、缩略图管线与一年不可变缓存",
    "学院场景使用其域 K2 实景扫描 + 3D 高斯泼溅，iframe 懒加载官方查看器",
    "Skyline Express 以 1:1 镜像接入，保留原作者 Qiuzizhao 的署名与原始内容",
    "DeepSeek Harness 参与开发协作：代码评审、调试与部署验证",
  ],
  timeline: [
    { date: "2025.08", title: "加入 GitHub", desc: "注册 Li-Guijiang，开始把作品放到公开仓库。" },
    { date: "2026.11", title: "项目并行期", desc: "数据加工、智能制造与视觉检测项目持续推进。" },
    { date: "2026.12.08", title: "LGJ 统一站启动", desc: "把 DreamAI、个人空间与作品入口收拢到 liguijiang.com。" },
    { date: "2026.12.12", title: "照片墙 2.0", desc: "相册式图库、缩略图管线、性能与缓存重构。" },
    { date: "2026.12.14", title: "开发者档案上线", desc: "上线开发者公告与档案，把正在做的事讲清楚。" },
    { date: "2026.12.20", title: "回到根路径，恢复原版", desc: "恢复原来的版式、配色与动态壁纸；DreamAI 同域 /ai；头像换成新的 Dream 形象。" },
  ],
};


/** 首页横幅 / 开发者页 / 公告弹窗共用的「正在做的事」：DreamAI */
export const gameProject = {
  codename: "PROJECT DREAM-AI",
  title: "DreamAI · 通用智能体",
  note: "v1.5",
  genre: "通用 AI 助手 · 对话 / 工作模式",
  status: "已上线",
  platform: "Web + Windows 桌面端",
  features: ["流式对话与深度思考", "工作模式：先拆计划，再逐步执行", "语音输入、附件阅读与文档工作台", "Web 与 Windows 桌面端双端可用"],
  description:
    "DreamAI 是一个会思考、能协作的通用智能体：写作、编程、推理与创意，都可以从一句话开始。它在 liguijiang.com/ai，与 Dream Space 共用同一个域名。",
};
