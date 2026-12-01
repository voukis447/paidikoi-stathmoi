import type { MetadataRoute } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  "https://pedikistathmi.org";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages = [
    { path: "/el", priority: 1, changeFrequency: "daily" as const },
    { path: "/en", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/el/pricing", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/en/pricing", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/el/register", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/en/register", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/el/terms", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/en/terms", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  return pages.map((page) => ({
    url: `${siteUrl}${page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
