// siteConfig.ts - Dream Space 全站配置中心
// 整站挂在 https://liguijiang.com/dream 子路径，DreamAI 仍在根路径 https://liguijiang.com/

export const siteConfig = {
  // 网站标题与博主信息
  title: "Dream · 个人空间",
  siteName: "Dream Space",
  url: "https://liguijiang.com/dream",
  authorName: "李贵江",
  nickname: "Dream",
  bio: "李贵江（Dream）的个人空间：AI、代码、项目与一路走来的记录",

  // 头像设置
  avatarUrl: "/dream/images/dream/avatar-dream.jpg",

  // DreamAI 根站入口
  dreamAiUrl: "https://liguijiang.com/",

  // 背景设置：以 DreamAI 的深蓝 / 青 / 靛蓝渐变作为主视觉，轻量且不必加载背景视频
  useGradient: true,
  themeColors: ["#06182f", "#0b3358", "#16336b", "#071424"],
  bgPoster: "",
  bgImages: [
    "/dream/images/dream/skyline-cover.webp",
    "/dream/images/dream/dreamai-desktop.png",
    "/dream/images/dream/skyline-park.webp",
  ],

  // 默认封面图
  defaultPostCover: "/dream/images/dream/dreamai-desktop.png",

  // 照片墙预览图
  photoWallImage: "/dream/images/dream/skyline-cover.webp",

  // 云音乐配置：Dream Space 不绑定任何旧歌单；留空时首页和音乐页展示占位状态
  cloudMusicPlaylistId: "",
  cloudMusicIds: [],

  // 后端接口前缀：整站挂在 /dream 下，接口同源走 /dream/api
  apiBaseUrl: "/dream",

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
  buildDate: "2026-12-20T12:00:00+08:00",
  footerBadges: [
    { name: "Next.js", color: "text-sky-500" },
    { name: "React 19", color: "text-cyan-400" },
    { name: "Tailwind 4", color: "text-teal-400" },
    { name: "DreamAI", color: "text-indigo-400" },
  ],
  // 备案号
  icpConfig: {
    name: "黔ICP备2026016307号-1",
    link: "https://beian.miit.gov.cn/",
  },
  // 公安联网备案
  gonganConfig: {
    name: "贵公网安备52052202252645号",
    link: "https://www.beian.gov.cn/portal/registerSystemInfo?recordcode=52052202252645",
    badgeImage: "/dream/gongan-beian.png",
  },
  moeIcpConfig: {
    name: "",
    link: "",
  },

  // 分类标题
  chatterTitle: "动态",
  chatterDescription: "开发、AI 与日常",
};
