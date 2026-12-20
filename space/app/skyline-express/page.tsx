import type { Metadata } from "next";
import SkylineExperience from "./SkylineExperience";

export const metadata: Metadata = {
  metadataBase: new URL("https://liguijiang.com"),
  title: "驶向天际线 · Skyline Express",
  description:
    "从海湾驶入现代都市的实时 3D 轻轨之旅，全长 4 分 16 秒。Three.js + WebGL 2 单文件互动版，现已作为 Dream Space 的 3D 体验上线；3D 内容 1:1 保留自原作 Qiuzizhao。",
  alternates: {
    canonical: "/dream/skyline-express",
  },
  openGraph: {
    title: "驶向天际线 · Skyline Express | Dream Space",
    description: "从海湾驶入现代都市的实时 3D 轻轨之旅，全长 4 分 16 秒；1:1 原作 · Qiuzizhao。",
    url: "https://liguijiang.com/dream/skyline-express",
    type: "website",
    images: [
      {
        url: "/dream/skyline-express/cover.webp",
        width: 1418,
        height: 746,
        alt: "驶向天际线 · 落日下的城市与高架轻轨",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export default function SkylineExpressPage() {
  return (
    <>
      <link rel="preload" as="image" href="/dream/skyline-express/cover.webp" fetchPriority="high" />
      <SkylineExperience />
    </>
  );
}
