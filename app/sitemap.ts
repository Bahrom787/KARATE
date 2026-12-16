import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/content";
import { SECTIONS } from "@/lib/sections";
import { getTermCategories } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const latest = articles.reduce((m, a) => (a.updated > m ? a.updated : m), "");
  return [
    { url: absoluteUrl("/"), lastModified: latest || undefined, changeFrequency: "weekly", priority: 1 },
    ...SECTIONS.map((s) => ({ url: absoluteUrl(s.href), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...getTermCategories().map((c) => ({ url: absoluteUrl(`/terminology/category/${c.key}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: absoluteUrl("/about"), changeFrequency: "yearly" as const, priority: 0.3 },
    ...articles.map((a) => ({
      url: absoluteUrl(a.href),
      lastModified: a.updated || undefined,
      changeFrequency: "monthly" as const,
      priority: a.status === "verified" ? 0.7 : 0.5,
    })),
  ];
}
