import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const DIR = path.join(process.cwd(), "content", "kennisbank");

export const GROUPS = ["Licht en meten", "Lichtberekening", "Armaturen en techniek", "Normen, kosten en regels"] as const;

export type Term = {
  slug: string;
  term: string;
  short: string;
  synonyms: string[];
  related: string[];
  articles: string[];
  group: string;
  html: string;
  words: number;
};

let cache: Term[] | null = null;

export function getTerms(): Term[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  if (!fs.existsSync(DIR)) return [];
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
      const list = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
      return {
        slug: file.replace(/\.md$/, ""),
        term: String(data.term),
        short: String(data.short),
        synonyms: list(data.synonyms).map((s) => s.toLowerCase()),
        related: list(data.related),
        articles: list(data.articles),
        group: String(data.group),
        html: marked.parse(content, { async: false }) as string,
        words: content.split(/\s+/).filter(Boolean).length,
      };
    })
    .sort((a, b) => a.term.localeCompare(b.term, "nl"));
  return cache;
}

export function getTerm(slug: string) {
  return getTerms().find((t) => t.slug === slug);
}

/** Vaste zinsdelen die naar een verdiepend artikel of een tool linken (eerste voorkomen per pagina). */
const PAGE_LINKS: { phrases: string[]; href: string }[] = [
  { phrases: ["led-panelen", "led-paneel"], href: "/artikelen/led-paneel-60x60/" },
  { phrases: ["led-downlights", "led-downlight", "downlights"], href: "/artikelen/led-downlight/" },
  { phrases: ["high bay", "highbay", "high bays"], href: "/artikelen/led-high-bay/" },
  { phrases: ["lichtlijnsysteem", "lichtlijn"], href: "/artikelen/led-lichtlijn/" },
  { phrases: ["led tl-buis", "led tl-buizen", "led-buis", "led-buizen"], href: "/artikelen/led-tl-buis/" },
  { phrases: ["led-armaturen", "led-armatuur"], href: "/artikelen/led-armatuur/" },
  { phrases: ["lichtadvies"], href: "/artikelen/lichtadvies-voor-bedrijven/" },
  { phrases: ["dialux"], href: "/artikelen/dialux-of-online-lichtplan/" },
  { phrases: ["pl-c", "pl-s"], href: "/artikelen/pl-c-of-pl-s/" },
  { phrases: ["bedrijfsverlichting"], href: "/artikelen/bedrijfsverlichting/" },
  { phrases: ["werkplaatsverlichting"], href: "/artikelen/werkplaatsverlichting/" },
  { phrases: ["mains led", "mains-led"], href: "/artikelen/em-hf-mains-led-tl/" },
  { phrases: ["tl vervangen door led", "tl vervangen"], href: "/artikelen/tl-vervangen-door-led/" },
  { phrases: ["lichtplan"], href: "/lichtplan/" },
];

type Rule = { re: RegExp; href: string; title?: string };

const SKIP = new Set(["a", "h1", "h2", "h3", "h4", "h5", "h6", "code", "pre", "figcaption", "script", "style", "button", "label", "summary"]);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function rules(selfHref: string): Rule[] {
  const out: Rule[] = [];
  const add = (phrases: string[], href: string, title?: string) => {
    if (!phrases.length || href === selfHref) return;
    // Langste eerst, zodat "led tl-buizen" voor "led-buis" gaat. Hoofdletterongevoelig, alleen hele woorden.
    const alt = [...phrases].sort((a, b) => b.length - a.length).map((p) => esc(p).replace(/[ -]/g, "[ -]")).join("|");
    out.push({ re: new RegExp(`(?<![\\p{L}\\p{N}-])(${alt})(?![\\p{L}\\p{N}]|-[\\p{L}\\p{N}])`, "iu"), href, title });
  };
  for (const t of getTerms()) add(t.synonyms, `/kennisbank/${t.slug}/`, t.short);
  for (const p of PAGE_LINKS) add(p.phrases, p.href);
  return out;
}

/**
 * Zet in gerenderde HTML het eerste voorkomen van elk kennisbankbegrip en elk vast zinsdeel om in een interne link.
 * Slaat koppen, bestaande links, code en bijschriften over, en linkt nooit naar de pagina zelf of naar een
 * adres waar de pagina al naar linkt.
 */
export function autoLink(html: string, selfHref: string, opts: { maxTerms?: number; maxPages?: number } = {}): string {
  const maxTerms = opts.maxTerms ?? 10;
  const maxPages = opts.maxPages ?? 5;
  const existing = new Set([...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]));
  let pending = rules(selfHref).filter((r) => !existing.has(r.href));
  let terms = 0;
  let pages = 0;
  const stack: string[] = [];
  return html.replace(/(<[^>]+>)|([^<]+)/g, (whole, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      const m = tag.match(/^<(\/?)([a-zA-Z0-9]+)/);
      if (m && SKIP.has(m[2].toLowerCase()) && !tag.endsWith("/>")) {
        if (m[1]) {
          const i = stack.lastIndexOf(m[2].toLowerCase());
          if (i >= 0) stack.splice(i, 1);
        } else stack.push(m[2].toLowerCase());
      }
      return tag;
    }
    if (!text || stack.length || !text.trim()) return whole;
    // Segmenten: gewone tekst (string) of een al ingevoegde link ({ html }), zodat we nooit binnen een link zoeken.
    let segs: (string | { html: string })[] = [text];
    for (const r of [...pending]) {
      const isTerm = r.href.startsWith("/kennisbank/");
      if (isTerm ? terms >= maxTerms : pages >= maxPages) continue;
      const i = segs.findIndex((s) => typeof s === "string" && r.re.test(s));
      if (i < 0) continue;
      const s = segs[i] as string;
      const m = r.re.exec(s)!;
      const link = `<a class="autolink${isTerm ? " autolink--term" : ""}" href="${r.href}"${r.title ? ` title="${attr(r.title)}"` : ""}>${m[1]}</a>`;
      segs = [...segs.slice(0, i), s.slice(0, m.index), { html: link }, s.slice(m.index + m[1].length), ...segs.slice(i + 1)];
      pending = pending.filter((p) => p !== r);
      if (isTerm) terms++;
      else pages++;
    }
    return segs.map((s) => (typeof s === "string" ? s : s.html)).join("");
  });
}
