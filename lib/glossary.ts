import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { extractFaq, type Faq } from "@/lib/content";

const DIR = path.join(process.cwd(), "content", "kennisbank");

export const GROUPS = ["Licht en meten", "Lichtberekening", "Armaturen en techniek", "Normen, kosten en regels"] as const;

export type Term = {
  slug: string;
  term: string;
  /** Kop boven de pagina, als die uitgebreider is dan het begrip zelf. */
  title: string;
  short: string;
  synonyms: string[];
  related: string[];
  articles: string[];
  group: string;
  html: string;
  faq: Faq[];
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
        title: String(data.title ?? data.term),
        short: String(data.short),
        synonyms: list(data.synonyms).map((s) => s.toLowerCase()),
        related: list(data.related),
        articles: list(data.articles),
        group: String(data.group),
        html: marked.parse(content, { async: false }) as string,
        faq: extractFaq(content),
        words: content.split(/\s+/).filter(Boolean).length,
      };
    })
    .sort((a, b) => a.term.localeCompare(b.term, "nl"));
  return cache;
}

export function getTerm(slug: string) {
  return getTerms().find((t) => t.slug === slug);
}

export type TermLink = { slug: string; term: string; short: string; group: string; href: string };

/**
 * Begrippen met een eigen artikel of pagina. Ze staan wel in het kennisbankoverzicht, maar linken direct naar die
 * pagina, zodat er geen twee pagina's op hetzelfde zoekwoord staan. De oude adressen verwijzen door in next.config.
 */
const LINKED_TERMS: (TermLink & { synonyms: string[] })[] = [
  { slug: "nen-en-12464-1", term: "NEN-EN 12464-1", short: "NEN-EN 12464-1 is de Europese norm voor verlichting van werkplekken binnen. Hij noemt per ruimte de lux, gelijkmatigheid, UGR en Ra, zoals 500 lux voor kantoor.", synonyms: ["nen-en 12464-1", "nen-en-12464-1"], group: "Normen, kosten en regels", href: "/artikelen/nen-en-12464-1/" },
  { slug: "ugr", term: "UGR", short: "UGR (Unified Glare Rating) drukt hinderlijke verblinding uit in één getal, meestal tussen 10 en 30. Voor kantoor- en beeldschermwerk geldt maximaal 19.", synonyms: ["ugr", "ugr-waarde", "verblindingswaarde"], group: "Licht en meten", href: "/artikelen/ugr-waarde/" },
  { slug: "t8-en-t5", term: "T8 en T5 (TL-buizen)", short: "T8 en T5 zijn TL-buizen met een diameter van 26 mm en 16 mm. Een T8 van 120 cm is 36 W, een T5 van 115 cm 28 W. Ze passen niet in elkaars armatuur.", synonyms: ["t8-buis", "t5-buis", "t8-buizen", "t5-buizen"], group: "Armaturen en techniek", href: "/artikelen/t5-of-t8-led-tl/" },
  { slug: "terugverdientijd", term: "Terugverdientijd", short: "De terugverdientijd is de investering gedeeld door de besparing per jaar. Een LED-project van € 2.700 dat € 1.350 per jaar bespaart, is in 2 jaar terugverdiend.", synonyms: ["terugverdientijd", "terugverdientijden"], group: "Normen, kosten en regels", href: "/artikelen/terugverdientijd-led-verlichting/" },
  { slug: "energiebesparingsplicht", term: "Energiebesparingsplicht", short: "Verbruikt een locatie 50.000 kWh of 25.000 m³ aardgasequivalent per jaar of meer, dan moet u alle maatregelen nemen die zich binnen 5 jaar terugverdienen.", synonyms: ["energiebesparingsplicht", "informatieplicht"], group: "Normen, kosten en regels", href: "/energiebesparingsplicht/" },
];

/** Alle begrippen met hun adres: eigen kennisbankpagina of het artikel dat het begrip behandelt. */
export function getTermLinks(): TermLink[] {
  return [...getTerms().map((t) => ({ slug: t.slug, term: t.term, short: t.short, group: t.group, href: `/kennisbank/${t.slug}/` })), ...LINKED_TERMS].sort((a, b) =>
    a.term.localeCompare(b.term, "nl"),
  );
}

export const termLinksFor = (slugs: string[]) => {
  const all = getTermLinks();
  return slugs.map((s) => all.find((t) => t.slug === s)).filter((t): t is TermLink => Boolean(t));
};

/** Belangrijkste pagina van de site: telt nooit mee voor het maximum aantal links, zodat hij altijd een plek krijgt. */
const LICHTPLAN = "/lichtplan/";

/** Vaste zinsdelen die naar een verdiepend artikel of een tool linken (eerste voorkomen per pagina). */
const PAGE_LINKS: { phrases: string[]; href: string }[] = [
  { phrases: ["lichtplan"], href: LICHTPLAN },
  { phrases: ["led-panelen", "led-paneel"], href: "/artikelen/led-paneel/" },
  { phrases: ["led-inbouwspots", "inbouwspots", "inbouwspot"], href: "/artikelen/led-inbouwspots/" },
  { phrases: ["railverlichting"], href: "/artikelen/railverlichting/" },
  { phrases: ["slimme kantoorverlichting", "slimme verlichting", "slimme lampen"], href: "/artikelen/slimme-kantoorverlichting/" },
  { phrases: ["led-dimmer"], href: "/artikelen/led-dimmer/" },
  { phrases: ["halogeenlampen", "halogeenspots", "halogeen"], href: "/artikelen/halogeen-vervangen-door-led/" },
  { phrases: ["waterdichte armaturen", "waterdicht armatuur", "waterdicht led-armatuur", "waterdichte led-armaturen"], href: "/artikelen/waterdicht-tl-armatuur/" },
  { phrases: ["bewegingssensor", "bewegingsmelder", "aanwezigheidssensor"], href: "/artikelen/verlichting-met-bewegingssensor/" },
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
  { phrases: ["informatieplicht energiebesparing", "informatieplicht"], href: "/artikelen/informatieplicht-energiebesparing/" },
  { phrases: ["tl-starter", "led-starter"], href: "/artikelen/tl-starter/" },
  { phrases: ["led tl-armatuur", "led tl-armaturen", "tl-armatuur", "tl-armaturen"], href: "/artikelen/led-tl-armatuur/" },
  { phrases: ["pl-lamp vervangen", "pl-lampen", "led pl-lampen"], href: "/artikelen/pl-lamp-vervangen-door-led/" },
  { phrases: ["lux berekenen", "hoeveel lumen"], href: "/calculators/lux-berekenen/" },
  { phrases: ["tl vervangen door led", "tl vervangen"], href: "/artikelen/tl-vervangen-door-led/" },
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
  for (const t of LINKED_TERMS) add(t.synonyms, t.href, t.short);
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
      const isMain = r.href === LICHTPLAN;
      if (!isMain && (isTerm ? terms >= maxTerms : pages >= maxPages)) continue;
      const i = segs.findIndex((s) => typeof s === "string" && r.re.test(s));
      if (i < 0) continue;
      const s = segs[i] as string;
      const m = r.re.exec(s)!;
      const link = `<a class="autolink${isTerm ? " autolink--term" : ""}" href="${r.href}"${r.title ? ` title="${attr(r.title)}"` : ""}>${m[1]}</a>`;
      segs = [...segs.slice(0, i), s.slice(0, m.index), { html: link }, s.slice(m.index + m[1].length), ...segs.slice(i + 1)];
      pending = pending.filter((p) => p !== r);
      if (isTerm) terms++;
      else if (!isMain) pages++;
    }
    return segs.map((s) => (typeof s === "string" ? s : s.html)).join("");
  });
}
