import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/skyline-express/play/", "/ai/api/"],
      },
    ],
    sitemap: "https://liguijiang.com/sitemap.xml",
    host: "https://liguijiang.com",
  };
}
