export interface Moment {
  id: string;
  content: string;
  images?: string[];
  mood?: string;
  likes: number;
  created_at: string;
}

/** 说说（Moments）内容母本：与 data/chatters.ts 的主题保持一致，带上图片与心情。 */
export const momentsData: Moment[] = [
  {
    id: "1",
    content: "Dream Space 新版本上线了。整站搬到 /dream，换上 DreamAI 的蓝青配色，导航里也多了回根站的入口。",
    images: ["/dream/images/dream/dreamai-desktop.png", "/dream/images/dream/dreamai-og.png"],
    mood: "上线",
    likes: 12,
    created_at: "2026-12-20T15:20:00+08:00",
  },
  {
    id: "2",
    content: "DreamAI 的文档模式跑通了：从一句话需求到 Word / PDF，中间的计划、调用和结果都能在运行记录里看到。",
    images: ["/dream/images/dream/dreamai-og.png"],
    mood: "专注",
    likes: 9,
    created_at: "2026-12-18T22:40:00+08:00",
  },
  {
    id: "3",
    content: "给 Skyline Express 补了移动端体验。五分钟的旅程，想让手机用户也能完整坐完。",
    images: ["/dream/images/dream/skyline-cover.webp", "/dream/images/dream/skyline-sea.webp"],
    mood: "满足",
    likes: 8,
    created_at: "2026-12-15T19:10:00+08:00",
  },
  {
    id: "4",
    content: "重新检查了 K2 信息学院 3 楼的漫游路线，704 万个高斯点里，还是入口大厅的光最好看。",
    images: ["/dream/images/academy/cover.jpg", "/dream/images/academy/01-hall.jpg"],
    mood: "走走",
    likes: 10,
    created_at: "2026-12-12T16:30:00+08:00",
  },
  {
    id: "5",
    content: "一次彻底的路径大扫除。做迁移最费时间的不是改代码，而是确认每个资源都还找得到。",
    mood: "工程",
    likes: 5,
    created_at: "2026-12-10T23:05:00+08:00",
  },
  {
    id: "6",
    content: "本周复盘：DreamAI、Skyline、学院实景和阅读器，终于被放进同一张待办清单。先把最想做的做完，再谈完美。",
    images: ["/dream/images/dream/skyline-park.webp"],
    mood: "复盘",
    likes: 7,
    created_at: "2026-12-08T21:00:00+08:00",
  },
];
