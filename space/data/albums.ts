export interface Photo {
  url: string;
  caption?: string;
}

export interface Album {
  id: string;
  title: string;
  description: string;
  cover: string;
  date: string;
  photos: Photo[];
}

/**
 * Dream Space 相册内容母本。
 * 前端直接使用的图片都位于 /public/images/dream 与 /public/images/academy；
 * 线上相册由后台/数据库管理，这里同时作为内容初始化与演示的参考。
 */
export const albums: Album[] = [
  {
    id: "skyline-express",
    title: "Skyline Express · 实机",
    description: "驶向天际线的 4 分 16 秒实时 3D 轻轨之旅，从海湾到灯塔的五站沿途风景。",
    cover: "/dream/images/dream/skyline-cover.webp",
    date: "2026.12",
    photos: [
      { url: "/dream/images/dream/skyline-cover.webp", caption: "落日下的城市与高架轻轨" },
      { url: "/dream/images/dream/skyline-sea.webp", caption: "跨海大桥上的轻轨列车" },
      { url: "/dream/images/dream/skyline-park.webp", caption: "樱花树与玻璃花房之间的高架轻轨" },
      { url: "/dream/images/dream/skyline-market.webp", caption: "暮色中的街边夜市与轻轨" },
      { url: "/dream/images/dream/skyline-lighthouse.webp", caption: "海岛、灯塔与驶向天际线的列车" },
    ],
  },
  {
    id: "academy-3dgs",
    title: "3DGS 学院实景",
    description: "其域 K2 手持扫描仪采集的 K2 信息学院 3 楼，704 万个高斯点重建的整层校园。",
    cover: "/dream/images/academy/cover.jpg",
    date: "2026.05",
    photos: [
      { url: "/dream/images/academy/cover.jpg", caption: "玻璃幕墙 · 入口大厅" },
      { url: "/dream/images/academy/01-hall.jpg", caption: "长廊 · 学院文化墙" },
      { url: "/dream/images/academy/02-gallery.jpg", caption: "信息学院 · 展示墙" },
      { url: "/dream/images/academy/03-light.jpg", caption: "门洞 · 院外绿意" },
      { url: "/dream/images/academy/04-corridor.jpg", caption: "转角 · 安全出口" },
      { url: "/dream/images/academy/06-hall.jpg", caption: "光带 · 八角标识" },
    ],
  },
  {
    id: "dreamai-product",
    title: "DreamAI · 产品与设计",
    description: "DreamAI 的界面、品牌与分享视觉：把想法交给 Dream，让每个灵感都有回响。",
    cover: "/dream/images/dream/dreamai-desktop.png",
    date: "2026.12",
    photos: [
      { url: "/dream/images/dream/dreamai-banner.webp", caption: "DreamAI 品牌横幅 · 星球轨道" },
      { url: "/dream/images/dream/dreamai-desktop.png", caption: "DreamAI 桌面端 · 文档模式" },
      { url: "/dream/images/dream/dreamai-og.png", caption: "DreamAI 分享封面" },
      { url: "/dream/images/dream/dreamai-icon.png", caption: "DreamAI 星球徽标" },
    ],
  },
  {
    id: "developer-daily",
    title: "开发者日常",
    description: "Dream 的头像、项目封面与日常构建记录，留一页给正在生长中的作品。",
    cover: "/dream/images/dream/avatar-dream.jpg",
    date: "2026.12",
    photos: [
      { url: "/dream/images/dream/avatar-dream.jpg", caption: "李贵江（Dream）" },
      { url: "/dream/images/dream/skyline-cover.webp", caption: "Skyline Express 实机封面" },
      { url: "/dream/images/dream/dreamai-desktop.png", caption: "DreamAI 桌面端" },
      { url: "/dream/images/dream/dreamai-og.png", caption: "DreamAI 分享封面" },
    ],
  },
];
