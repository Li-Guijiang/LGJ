export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  cover: string;
}

/**
 * Dream Space 文章内容母本（用于演示 / 初始化参考）。
 * 线上文章正文由 FastAPI + MySQL 提供；这里保留与首页、归档和搜索一致的主题与封面。
 */
export const postsData: Post[] = [
  {
    slug: "dreamai-open-source-notes",
    title: "DreamAI：把想法交给 Dream，让每个灵感都有回响",
    description: "从产品愿景到桌面端体验，记录 DreamAI 作为通用 AI 助手的开源实践与设计取舍。",
    date: "2026-12-18",
    category: "项目",
    tags: ["DreamAI", "AI 助手", "开源"],
    cover: "/dream/images/dream/dreamai-desktop.png",
  },
  {
    slug: "lgj-unified-site",
    title: "LGJ 统一站：DreamAI 与 Dream Space 的一次合流",
    description: "一个域名，三种打开方式：根路径的 DreamAI、/dream 的个人空间，以及一座可以漫游的 3D 城市。",
    date: "2026-12-16",
    category: "项目",
    tags: ["LGJ", "Next.js", "个人空间"],
    cover: "/dream/images/dream/skyline-park.webp",
  },
  {
    slug: "skyline-express-mobile",
    title: "Skyline Express 移动端优化手记",
    description: "在手机上保留 4 分 16 秒的完整旅程：轻量画质、横竖屏切换与指针锁定的取舍。",
    date: "2026-12-15",
    category: "技术",
    tags: ["Skyline Express", "Three.js", "移动端"],
    cover: "/dream/images/dream/skyline-cover.webp",
  },
  {
    slug: "academy-3dgs-rebuild",
    title: "用 704 万个高斯点，重建 K2 信息学院 3 楼",
    description: "从一次 10.5 小时的实景扫描，到能在浏览器里自由走动的 3DGS 数字校园。",
    date: "2026-12-12",
    category: "技术",
    tags: ["3DGS", "三维重建", "学院"],
    cover: "/dream/images/academy/cover.jpg",
  },
  {
    slug: "nextjs-subpath-deploy",
    title: "把 Next.js 应用挂到 /dream 子路径：踩坑与清单",
    description: "basePath、assetPrefix、静态资源与 Nginx 转发：一份从旧子路径迁移到 /dream 的工程量清单。",
    date: "2026-12-10",
    category: "技术",
    tags: ["Next.js", "部署", "Nginx"],
    cover: "/dream/images/dream/skyline-sea.webp",
  },
  {
    slug: "fullstack-notes-2026",
    title: "从算法题到全栈项目：一些备赛与工程笔记",
    description: "把训练题里的拆解思路带回真实项目：如何读需求、拆模块、做验证，以及及时收手。",
    date: "2026-12-06",
    category: "随笔",
    tags: ["全栈", "备赛", "记录"],
    cover: "/dream/images/dream/dreamai-desktop.png",
  },
];
