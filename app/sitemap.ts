import type { MetadataRoute } from "next";
import { getArticles } from "@/lib/content";
import { PAGES_UPDATED } from "@/lib/seo";
import { clusters, site } from "@/lib/site";
import { getGroups } from "@/lib/products";
import { SECTORS } from "@/lib/sectors";
import { getTerms } from "@/lib/glossary";

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = (d: string) => (d > PAGES_UPDATED ? d : PAGES_UPDATED);
  const pages: MetadataRoute.Sitemap = [
    { url: `${site.url}/` },
    { url: `${site.url}/calculators/led-besparing/` },
    { url: `${site.url}/calculators/lumen-naar-watt/` },
    { url: `${site.url}/calculators/lux-berekenen/` },
    { url: `${site.url}/lichtplan/` },
    ...SECTORS.map((s) => ({ url: `${site.url}/lichtplan/${s.slug}/` })),
    { url: `${site.url}/tl-naar-led/` },
    { url: `${site.url}/energiebesparingsplicht/` },
    { url: `${site.url}/whitepaper/` },
    { url: `${site.url}/kennisbank/` },
    ...getTerms().map((t) => ({ url: `${site.url}/kennisbank/${t.slug}/` })),
    { url: `${site.url}/privacy/` },
    { url: `${site.url}/over/` },
    { url: `${site.url}/producten/` },
    ...getGroups().map((g) => ({ url: `${site.url}/producten/${g.slug}/` })),
    ...clusters.filter((c) => c.slug !== "kennisbank").map((c) => ({ url: `${site.url}/onderwerpen/${c.slug}/` })),
    ...getArticles().map((a) => ({ url: `${site.url}/artikelen/${a.slug}/`, lastModified: latest(a.updated ?? a.date) })),
  ];
  return pages.map((p) => ({ lastModified: PAGES_UPDATED, ...p }));
}
