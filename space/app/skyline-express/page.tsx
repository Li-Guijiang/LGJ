import type { Metadata } from "next";
import SkylineExperience from "./SkylineExperience";

export const metadata: Metadata = {
  metadataBase: new URL("https://liguijiang.com"),
  title: "驶向天际线 · Skyline Express | Dream Space",
  description:
    "从海湾驶入现代都市的实时 3D 轻轨之旅，全长 4 分 16 秒。Three.js + WebGL 2 单文件互动版，现已作为 Dream 站点的新元素上线。",
  alternates: {
    canonical: "/skyline-express",
  },
  openGraph: {
    title: "驶向天际线 · Skyline Express | Dream Space",
    description: "从海湾驶入现代都市的实时 3D 轻轨之旅，全长 4 分 16 秒。",
    url: "https://liguijiang.com/skyline-express",
    type: "website",
    images: [
      {
        url: "/skyline-express/cover.webp",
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
      <link rel="preload" as="image" href="/skyline-express/cover.webp" fetchPriority="high" />
      <SkylineExperience />
    </>
  );
}
