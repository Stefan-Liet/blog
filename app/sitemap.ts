import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/content";
import { clusters, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/` },
    { url: `${site.url}/calculators/led-besparing/` },
    { url: `${site.url}/over/` },
    ...clusters.map((c) => ({ url: `${site.url}/onderwerpen/${c.slug}/` })),
    ...getArticles().map((a) => ({ url: `${site.url}/artikelen/${a.slug}/`, lastModified: a.updated ?? a.date })),
  ];
}
