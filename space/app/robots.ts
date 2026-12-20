import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dream/api/", "/dream/admin/", "/dream/skyline-express/play/"],
      },
    ],
    sitemap: "https://liguijiang.com/dream/sitemap.xml",
    host: "https://liguijiang.com",
  };
}
