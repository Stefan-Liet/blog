import data from "@/content/promoties.json";
import { cardTitle, exVat, getGroups, type Product } from "@/lib/products";

export type Placement = "artikel-midden" | "artikel-zijbalk" | "home";

/** Product dat niet in de feed staat (bijvoorbeeld alleen op b2b.lampgoedkoop.nl). */
type CustomProduct = {
  sku?: string;
  naam: string;
  afbeelding?: string;
  prijs?: number; // excl. btw
  url: string;
  specs?: string[];
};

type RawPromo = {
  id: string;
  actief?: boolean;
  van?: string;
  tot?: string;
  label?: string;
  titel: string;
  tekst?: string;
  producten?: (string | CustomProduct)[];
  knop?: { tekst: string; url: string };
  plekken: Placement[];
  onderwerpen?: string[];
};

export type PromoProduct = {
  key: string;
  name: string;
  image: string | null;
  price: number | null;
  url: string;
  specs: string[];
};

export type Promo = {
  id: string;
  label: string;
  title: string;
  text?: string;
  products: PromoProduct[];
  cta?: { text: string; url: string };
};

const raw = (data as { promoties: RawPromo[] }).promoties;

let skuIndex: Map<string, Product> | undefined;
function bySku(sku: string) {
  skuIndex ??= new Map(getGroups().flatMap((g) => g.products.map((p) => [p.sku, p] as const)));
  return skuIndex.get(sku);
}

/** Linkt met UTM-tags, zodat Lampgoedkoop Pro in Analytics ziet welk blok de klik opleverde. */
export function track(url: string, promoId: string, placement: string) {
  try {
    const u = new URL(url);
    u.searchParams.set("utm_source", "lampenwijzer");
    u.searchParams.set("utm_medium", "promo");
    u.searchParams.set("utm_campaign", promoId);
    u.searchParams.set("utm_content", placement);
    return u.toString();
  } catch {
    return url;
  }
}

function resolve(p: string | CustomProduct): PromoProduct | null {
  if (typeof p === "string") {
    const f = bySku(p);
    if (!f) return null;
    const specs = [f.watt != null ? `${f.watt} W` : "", f.lumen != null ? `${f.lumen} lm` : "", f.colour ?? ""].filter(Boolean);
    return {
      key: f.sku,
      name: cardTitle(f),
      image: f.image,
      price: exVat(f.price),
      url: f.url,
      specs,
    };
  }
  return { key: p.sku ?? p.naam, name: p.naam, image: p.afbeelding ?? null, price: p.prijs ?? null, url: p.url, specs: p.specs ?? [] };
}

function live(p: RawPromo, today: string) {
  return p.actief !== false && (!p.van || p.van <= today) && (!p.tot || p.tot >= today);
}

/** Actieve promoties voor een plek; optioneel gefilterd op onderwerp (cluster) van het artikel. */
export function promosFor(placement: Placement, cluster?: string): Promo[] {
  const today = new Date().toISOString().slice(0, 10);
  return raw
    .filter((p) => live(p, today) && p.plekken.includes(placement))
    .filter((p) => !cluster || !p.onderwerpen?.length || p.onderwerpen.includes(cluster))
    .map((p) => toPromo(p, placement));
}

export function promoById(id: string, placement: string): Promo | undefined {
  const today = new Date().toISOString().slice(0, 10);
  const p = raw.find((x) => x.id === id && live(x, today));
  return p ? toPromo(p, placement) : undefined;
}

function toPromo(p: RawPromo, placement: string): Promo {
  return {
    id: p.id,
    label: p.label ?? "Van Lampgoedkoop Pro",
    title: p.titel,
    text: p.tekst,
    products: (p.producten ?? [])
      .map(resolve)
      .filter((x): x is PromoProduct => Boolean(x))
      .map((x) => ({ ...x, url: track(x.url, p.id, placement) })),
    cta: p.knop ? { text: p.knop.tekst, url: track(p.knop.url, p.id, placement) } : undefined,
  };
}

const SHORTCODE = /<p>\s*\[\[promo:([\w-]+)\]\]\s*<\/p>/g;

/**
 * Knipt artikel-HTML in stukken rond [[promo:id]]-shortcodes. Staat er geen shortcode in,
 * dan komt de eerste passende "artikel-midden"-promotie vóór de middelste tussenkop.
 */
export function splitWithPromos(html: string, cluster: string): ({ html: string } | { promo: Promo })[] {
  const parts: ({ html: string } | { promo: Promo })[] = [];
  let last = 0;
  let found = false;
  for (const m of html.matchAll(SHORTCODE)) {
    found = true;
    parts.push({ html: html.slice(last, m.index) });
    const promo = promoById(m[1], "artikel");
    if (promo) parts.push({ promo });
    last = m.index! + m[0].length;
  }
  parts.push({ html: html.slice(last) });
  if (found) return parts;

  const auto = promosFor("artikel-midden", cluster)[0];
  const heads = [...html.matchAll(/<h2/g)].map((m) => m.index!);
  if (!auto || heads.length < 2) return parts;
  const at = heads[Math.floor(heads.length / 2)];
  return [{ html: html.slice(0, at) }, { promo: auto }, { html: html.slice(at) }];
}
