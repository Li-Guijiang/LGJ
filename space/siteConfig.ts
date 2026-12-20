// siteConfig.ts - 全站配置中心（Dream Space · 梦境空间）

export const siteConfig = {
  // 网站标题与博主信息（公开处使用 Dream / LiGuijiang；真实姓名只保留在开发者档案页）
  title: "Dream Space · 梦境空间",
  url: "https://liguijiang.com",
  authorName: "Dream",
  englishName: "LiGuijiang",
  bio: "这里是 Dream 的 Dream Space（梦境空间），存放项目、AI、成长碎片与一些想说的话",

  // 头像设置（图三 · 白发动漫形象）
  avatarUrl: "/images/dream/avatar-dream.jpg",

  // DreamAI 入口（与本站同域）
  dreamAiUrl: "/ai/",

  // 背景设置（恢复原版动态壁纸：bg1 / bg2 / bg3）
  useGradient: false,
  themeColors: ["#5ee0d6", "#6aa8ff", "#a78bfa", "#c9d8f2"],
  bgPoster: "",
  bgImages: [
    "/videos/bg1.mp4",
    "/videos/bg2.mp4",
    "/videos/bg3.mp4",
  ],

  // 默认封面图
  defaultPostCover: "/images/dream/skyline-cover.webp",

  // 照片墙预览图
  photoWallImage: "/images/dream/skyline-cover.webp",

  // 云音乐配置（保留原版歌单与播放器）
  cloudMusicPlaylistId: "17943739323",
  cloudMusicIds: [],

  // 后端接口前缀：整站就在根路径，接口同源走 /api
  apiBaseUrl: "",

  // 社交链接
  social: {
    github: "https://github.com/Li-Guijiang/LGJ",
    gitee: "",
    google: "",
    email: "",
    qq: "",
    wechat: "",
  },

  // 站点信息
  buildDate: "2026-12-20T15:30:00",
  footerBadges: [
    { name: "Next.js", color: "text-sky-500" },
    { name: "React 19", color: "text-cyan-400" },
    { name: "Tailwind 4", color: "text-teal-400" },
  ],
  // 备案号
  icpConfig: {
    name: "黔ICP备2026016307号-1",
    link: "https://beian.miit.gov.cn/",
  },
  // 公安联网备案（贵公网安备 520522022522645号）
  gonganConfig: {
    name: "贵公网安备520522022522645号",
    link: "https://www.beian.gov.cn/portal/registerSystemInfo?recordcode=520522022522645",
    badgeImage: "/images/gongan-beian.png",
  },
  moeIcpConfig: {
    name: "",
    link: "",
  },

  // 分类标题
  chatterTitle: "碎片",
  chatterDescription: "项目、AI 与日常的碎片记录",
};
