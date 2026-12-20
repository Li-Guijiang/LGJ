import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "开发者档案",
  description:
    "认识 Dream Space 的开发者李贵江（Dream）：全栈开发者、AI 应用与 3D 场景实践者，DreamAI 与 LGJ 统一站的作者，GitHub Li-Guijiang。",
};

export default function DeveloperLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
