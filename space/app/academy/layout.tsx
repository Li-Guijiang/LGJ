import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "3D 学院场景 · Dream Space",
  description:
    "Dream 的 3D 学院场景：K2 信息学院 3 楼三维实景漫游，704 万个高斯点重建的整层数字校园。",
};

export default function AcademyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
