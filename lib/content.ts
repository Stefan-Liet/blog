import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const DIR = path.join(process.cwd(), "content", "artikelen");

export type ArticleMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  cluster: string;
  minutes: number;
  products: string[];
  image?: string;
};

export type Faq = { q: string; a: string };
export type Article = ArticleMeta & { html: string; faq: Faq[] };

/** Vragen en antwoorden uit de sectie "## Veelgestelde vragen" (### vraag, daarna de antwoordtekst), voor FAQPage-structured data. */
export function extractFaq(md: string): Faq[] {
  const m = md.match(/^## Veelgestelde vragen\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m);
  if (!m) return [];
  return m[1]
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [q, ...rest] = block.split("\n");
      const a = rest.join(" ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
      return { q: q.trim(), a };
    })
    .filter((f) => f.q && f.a);
}

function read(file: string): Article {
  const raw = fs.readFileSync(path.join(DIR, file), "utf8");
  const { data, content } = matter(raw);
  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    slug: file.replace(/\.md$/, ""),
    title: String(data.title),
    description: String(data.description),
    date: String(data.date),
    updated: data.updated ? String(data.updated) : undefined,
    cluster: String(data.cluster),
    minutes: Math.max(1, Math.round(words / 220)),
    products: Array.isArray(data.products) ? data.products.map(String) : [],
    image: data.image ? String(data.image) : undefined,
    html: marked.parse(content, { async: false }) as string,
    faq: extractFaq(content),
  };
}

export function getArticles(): Article[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map(read)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getArticle(slug: string): Article | undefined {
  return getArticles().find((a) => a.slug === slug);
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
