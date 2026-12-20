export interface Photo {
  id: string;
  url: string;
  caption: string;
  orientation: "landscape" | "portrait" | "square";
}

export interface PhotoDay {
  date: string;
  label: string;
  photos: Photo[];
}

/** 照片墙的静态演示数据；线上相册由后台 / 数据库驱动。 */
export const photoDays: PhotoDay[] = [
  {
    date: "2026-12-20",
    label: "2026年12月20日",
    photos: [
      { id: "dream-avatar", url: "/dream/images/dream/avatar-dream.jpg", caption: "李贵江（Dream）", orientation: "square" },
      { id: "dreamai-desktop", url: "/dream/images/dream/dreamai-desktop.png", caption: "DreamAI 桌面端 · 文档模式", orientation: "landscape" },
      { id: "skyline-cover", url: "/dream/images/dream/skyline-cover.webp", caption: "Skyline Express 实机封面", orientation: "landscape" },
    ],
  },
  {
    date: "2026-12-14",
    label: "2026年12月14日",
    photos: [
      { id: "academy-cover", url: "/dream/images/academy/cover.jpg", caption: "K2 信息学院 3 楼 · 入口大厅", orientation: "landscape" },
      { id: "academy-hall", url: "/dream/images/academy/01-hall.jpg", caption: "长廊与学院文化墙", orientation: "landscape" },
      { id: "academy-gallery", url: "/dream/images/academy/02-gallery.jpg", caption: "信息学院展示墙", orientation: "landscape" },
    ],
  },
  {
    date: "2026-12-08",
    label: "2026年12月8日",
    photos: [
      { id: "dreamai-og", url: "/dream/images/dream/dreamai-og.png", caption: "DreamAI 分享封面", orientation: "landscape" },
      { id: "dreamai-banner", url: "/dream/images/dream/dreamai-banner.webp", caption: "DreamAI 星球轨道横幅", orientation: "landscape" },
      { id: "skyline-sea", url: "/dream/images/dream/skyline-sea.webp", caption: "跨海大桥上的轻轨列车", orientation: "landscape" },
    ],
  },
];
