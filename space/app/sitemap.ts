import type { MetadataRoute } from "next";

const BASE = "https://liguijiang.com";

const ROUTES: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" }> = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/ai/", priority: 0.9, changeFrequency: "weekly" },
  { path: "/skyline-express", priority: 0.9, changeFrequency: "weekly" },
  { path: "/photowall", priority: 0.8, changeFrequency: "weekly" },
  { path: "/posts", priority: 0.8, changeFrequency: "weekly" },
  { path: "/moments", priority: 0.7, changeFrequency: "weekly" },
  { path: "/projects", priority: 0.7, changeFrequency: "monthly" },
  { path: "/academy", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/developer", priority: 0.7, changeFrequency: "monthly" },
  { path: "/timeline", priority: 0.6, changeFrequency: "monthly" },
  { path: "/music", priority: 0.6, changeFrequency: "monthly" },
  { path: "/messages", priority: 0.5, changeFrequency: "weekly" },
  { path: "/friends", priority: 0.5, changeFrequency: "monthly" },
  { path: "/novel", priority: 0.5, changeFrequency: "monthly" },
  { path: "/bookmark", priority: 0.4, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
