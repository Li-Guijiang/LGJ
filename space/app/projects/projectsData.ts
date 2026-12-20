export interface Project {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  coverImage: string;
  techStack: string[];
  links: {
    github?: string;
    gitee?: string;
    live?: string;
    docs?: string;
  };
  featured?: boolean;
  status: "active" | "archived" | "developing";
  statusLabel: string;
}

export const projects: Project[] = [
  {
    id: "dream-space",
    name: "LGJ · 个人空间",
    description: "DreamAI + Dream Space + Skyline Express 的统一入口：一个域名，三种打开方式",
    longDescription:
      "以 Next.js 16 + React 19 + FastAPI 重构的 liguijiang.com：根路径是 DreamAI 通用 AI 助手，/dream 是 Dream Space 个人空间，Skyline Express 与 3DGS 学院实景作为独立体验接入同一套导航、内容与备案体系。",
    coverImage: "/dream/images/dream/skyline-cover.webp",
    techStack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "FastAPI", "MySQL"],
    links: {
      github: "https://github.com/Li-Guijiang/LGJ",
      live: "https://liguijiang.com/",
    },
    featured: true,
    status: "active",
    statusLabel: "维护中",
  },
  {
    id: "dreamai",
    name: "DreamAI",
    description: "通用 AI 助手：把想法交给 Dream，让每个灵感都有回响",
    longDescription:
      "DreamAI 是一个通用 AI 助手项目，围绕写作、编程、推理与创意场景展开：把对话、文档与工具调用放进同一个工作台，让每个人都能更清晰地思考、更自由地创造。",
    coverImage: "/dream/images/dream/dreamai-desktop.png",
    techStack: ["Python", "AI Agent", "LLM", "Next.js", "FastAPI"],
    links: {
      github: "https://github.com/Li-Guijiang/DreamAI",
      live: "https://liguijiang.com/",
    },
    featured: true,
    status: "active",
    statusLabel: "维护中",
  },
  {
    id: "skyline-express",
    name: "驶向天际线 · Skyline Express",
    description: "4 分 16 秒实时 3D 轻轨之旅，已接入 Dream Space",
    longDescription:
      "从海湾驶入现代都市的实时 3D 轻轨互动体验。Three.js + WebGL 2 渲染整座城市，单文件可离线运行。3D 体验内容 1:1 保留自原作 Qiuzizhao，未做修改；Dream Space 负责展示入口、排版与镜像仓库，并保留完整原作者署名。",
    coverImage: "/dream/images/dream/skyline-park.webp",
    techStack: ["Three.js", "WebGL 2", "GLSL", "单文件 HTML"],
    links: {
      github: "https://github.com/Li-Guijiang/skyline-express",
      live: "/dream/skyline-express",
    },
    featured: true,
    status: "active",
    statusLabel: "可体验",
  },
  {
    id: "academy-3dgs",
    name: "3DGS 学院实景",
    description: "704 万个高斯点，重建可以自由漫游的 K2 信息学院 3 楼",
    longDescription:
      "使用其域 K2 手持扫描仪采集 K2 信息学院 3 楼，10.5 小时建模、704 万个高斯点、4 级 LOD，把走廊、展厅、大厅与门洞外的庭院装进浏览器。通过 iframe 懒加载官方查看器，支持桌面与移动端漫游。",
    coverImage: "/dream/images/academy/cover.jpg",
    techStack: ["3DGS", "其域 K2", "点云", "WebGL", "LCC2"],
    links: {
      live: "/dream/academy",
    },
    featured: true,
    status: "active",
    statusLabel: "可漫游",
  },
  {
    id: "fengxiangxi-website",
    name: "枫香溪数智乡村官网",
    description: "红色文化传承与绿色产业振兴的数智乡村官方网站",
    longDescription:
      "为枫香溪打造的数智乡村官网，聚焦红色文化传承与绿色产业振兴，采用 Vue 构建的现代化展示型网站。",
    coverImage: "/dream/images/dream/skyline-sea.webp",
    techStack: ["Vue", "Vite", "JavaScript", "CSS"],
    links: {
      github: "https://github.com/Li-Guijiang/fengxiangxi-website",
    },
    featured: true,
    status: "active",
    statusLabel: "维护中",
  },
  {
    id: "tsp-optimization",
    name: "TSP 算法对比研究",
    description: "旅行商问题（TSP）的遗传算法 / 粒子群 / 蚁群算法对比研究",
    longDescription:
      "针对旅行商问题（TSP），采用遗传算法（GA）、粒子群优化算法（PSO）和蚁群优化算法（ACO）进行对比研究。通过数值实验评估三种算法在路径长度和收敛性能方面的表现。结果显示 PSO 收敛速度优势显著，ACO 稳定性与全局搜索能力优越，GA 最终路径质量最佳。",
    coverImage: "/dream/images/dream/skyline-sea.webp",
    techStack: ["Python", "算法", "优化"],
    links: {
      github: "https://github.com/Li-Guijiang/Optimization-and-Performance-Comparison-of-TSP-Using-GA-PSO-and-ACO",
    },
    status: "archived",
    statusLabel: "已归档",
  },
  {
    id: "dream",
    name: "Dream · Natural Research",
    description: "Natural Research — 自然研究相关项目",
    longDescription: "自然研究（Natural Research）方向的 Java 项目。",
    coverImage: "/dream/images/dream/skyline-market.webp",
    techStack: ["Java"],
    links: {
      github: "https://github.com/Li-Guijiang/Dream",
    },
    status: "developing",
    statusLabel: "开发中",
  },
  {
    id: "math",
    name: "math",
    description: "数学相关练习与代码",
    longDescription: "数学相关的代码练习仓库。",
    coverImage: "/dream/images/dream/dreamai-banner.webp",
    techStack: ["Python"],
    links: {
      github: "https://github.com/Li-Guijiang/math",
    },
    status: "archived",
    statusLabel: "已归档",
  },
  {
    id: "python",
    name: "Python",
    description: "Python 学习与实验代码",
    longDescription: "Python 学习过程中的实验与练习代码（Jupyter Notebook）。",
    coverImage: "/dream/images/dream/dreamai-desktop.png",
    techStack: ["Python", "Jupyter Notebook"],
    links: {
      github: "https://github.com/Li-Guijiang/Python",
    },
    status: "archived",
    statusLabel: "已归档",
  },
  {
    id: "blender",
    name: "Blender",
    description: "Blender 3D 建模练习",
    longDescription: "Blender 3D 建模相关的练习与作品。",
    coverImage: "/dream/images/dream/skyline-market.webp",
    techStack: ["Blender", "3D"],
    links: {
      github: "https://github.com/Li-Guijiang/Blender",
    },
    status: "developing",
    statusLabel: "开发中",
  },
  {
    id: "bluearchive",
    name: "BlueArchive",
    description: "Blue Archive 碧蓝档案相关项目",
    longDescription: "碧蓝档案（Blue Archive）相关的 CSS / 前端练习项目。",
    coverImage: "/dream/images/dream/skyline-lighthouse.webp",
    techStack: ["CSS", "前端"],
    links: {
      github: "https://github.com/Li-Guijiang/BlueArchive",
    },
    status: "developing",
    statusLabel: "开发中",
  },
  {
    id: "fengxiangxi",
    name: "fengxiangxi",
    description: "数智枫香溪网站",
    longDescription: "数智枫香溪相关的 Vue 网站项目。",
    coverImage: "/dream/images/dream/skyline-park.webp",
    techStack: ["Vue"],
    links: {
      github: "https://github.com/Li-Guijiang/fengxiangxi",
    },
    status: "developing",
    statusLabel: "开发中",
  },
];
