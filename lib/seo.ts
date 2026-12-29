import type { Metadata } from "next";
import entries from "@/content/metadata.json";
import { site } from "@/lib/site";

type Entry = { title: string; description?: string };
const META = entries as Record<string, Entry>;

/** Datum van de laatste inhoudelijke wijziging aan alle vaste pagina's; staat als lastmod in de sitemap. */
export const PAGES_UPDATED = "2026-12-29";

/**
 * Metatitel en -beschrijving van een pagina. De teksten staan in content/metadata.json; zonder regel daar
 * gelden de meegegeven titel en beschrijving. scripts/check-seo.mjs bewaakt lengte en uniciteit bij elke build.
 */
export function pageMeta(path: string, fallback: { title: string; description: string }, extra: Metadata = {}): Metadata {
  const title = META[path]?.title ?? fallback.title;
  const description = META[path]?.description ?? fallback.description;
  return {
    ...extra,
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: site.name,
      locale: "nl_NL",
      type: "website",
      url: path,
      images: [{ url: "/images/kantoor.webp", width: 1600, height: 1067 }],
      ...extra.openGraph,
      title,
      description,
    } as Metadata["openGraph"],
  };
}

/** Kruimelpad als structured data. Home komt er vanzelf voor. */
export function breadcrumbLd(items: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...items].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${site.url}${path}`,
    })),
  };
}

/** Veelgestelde vragen als structured data. */
export function faqLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
