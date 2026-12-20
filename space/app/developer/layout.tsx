import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dream · 开发者 | Dream Space · 梦境空间",
  description:
    "认识 Dream Space 的开发者 Dream：全栈开发者、AI 应用与 3D 场景实践者，GitHub Li-Guijiang，正在打磨 DreamAI 通用智能体。",
};

export default function DeveloperLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
