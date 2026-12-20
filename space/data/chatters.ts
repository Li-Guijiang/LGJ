export interface Chatter {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
}

/** 动态（说说）内容母本：开发、AI 与日常。 */
export const chattersData: Chatter[] = [
  {
    slug: "dream-space-rebuilt",
    title: "回到根路径，换了新的 Dream 形象",
    description: "站点回到 liguijiang.com 根路径，恢复原来的版式、配色与动态壁纸；头像换成了新的 Dream 形象，导航里也多了 Dream AI 的入口。",
    date: "2026-12-20",
    tags: ["Dream", "LGJ"],
  },
  {
    slug: "dreamai-document-mode",
    title: "DreamAI 的文档模式跑通了",
    description: "从一句话需求到 Word / PDF 文档，中间的计划、调用和结果都能在右侧运行记录里看到。把过程摊开，比只给一个结果更让人放心。",
    date: "2026-12-18",
    tags: ["DreamAI", "AI 应用"],
  },
  {
    slug: "skyline-mobile-lite",
    title: "轻轨开进手机里了",
    description: "给 Skyline Express 补了移动端轻享画质与横竖屏适配。五分钟的旅程，也想让手机用户完整坐完。",
    date: "2026-12-15",
    tags: ["Skyline Express", "Three.js"],
  },
  {
    slug: "academy-3dgs-remap",
    title: "704 万个高斯点的新视角",
    description: "重新检查了 K2 信息学院 3 楼的漫游路线和移动端加载，把入口大厅的封面换成更亮的一张。三维实景还是得自己走一圈才知道哪里好看。",
    date: "2026-12-12",
    tags: ["3DGS", "学院场景"],
  },
  {
    slug: "subpath-cleaning-day",
    title: "一次彻底的路径大扫除",
    description: "把旧前缀、旧缓存和旧图片一起清掉，统一收回根路径。做迁移最费时间的不是改代码，而是确认每个资源都还找得到。",
    date: "2026-12-10",
    tags: ["工程", "部署"],
  },
  {
    slug: "weekly-review",
    title: "这周的进度小记",
    description: "DreamAI、Skyline、学院实景和那个一直想写的阅读器，终于被放进同一张待办清单。先把最想做的做完，再谈完美。",
    date: "2026-12-08",
    tags: ["每周复盘", "开发"],
  },
];
