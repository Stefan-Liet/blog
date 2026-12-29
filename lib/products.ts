import data from "@/content/products.json";

export type Product = {
  sku: string;
  name: string;
  brand: string;
  specs: string[];
  watt: number | null;
  lumen: number | null;
  length: number | null;
  colour: string | null;
  kelvin: number | null;
  fitting: string | null;
  driver: string | null;
  dimmable: boolean;
  replaces: string | null;
  price: number | null;
  inStock: boolean;
  image: string | null;
  url: string;
};

export type Group = {
  slug: string;
  category: string;
  title: string;
  /** Eigen peildatum als alleen deze groep is ververst. */
  fetchedAt?: string;
  products: Product[];
};

/** Eigen redactionele duiding per productgroep. */
export const GROUP_INFO: Record<string, { intro: string; article?: { slug: string; title: string } }> = {
  "led-tl-t8": {
    intro: "Vervangers voor T8-TL-buizen van 60 en 120 cm, met G13-fitting. Werken op een magnetisch voorschakelapparaat met starter of na ombouw op netspanning.",
    article: { slug: "tl-vervangen-door-led", title: "TL vervangen door LED: de complete overstapgids" },
  },
  "led-tl-t5": {
    intro: "Vervangers voor T5-TL-buizen met G5-fitting. Er zijn uitvoeringen voor netspanning en voor een elektronisch voorschakelapparaat (HF); kijk goed welke u nodig heeft.",
    article: { slug: "t5-of-t8-led-tl", title: "T5 of T8 LED TL: wat zijn de verschillen?" },
  },
  "led-pl-c": {
    intro: "LED-vervangers voor PL-C-lampen met G24d-fitting. Het nummer achter de fitting (-1, -2 of -3) moet overeenkomen met de oude lamp.",
    article: { slug: "pl-c-of-pl-s", title: "PL-C of PL-S: welke lamp heb ik nodig?" },
  },
  "led-pl-s": {
    intro: "LED-vervangers voor 2-pins PL-S-lampen met G23-fitting, veel gebruikt in wandarmaturen, trappenhuizen en noodverlichting.",
    article: { slug: "pl-c-of-pl-s", title: "PL-C of PL-S: welke lamp heb ik nodig?" },
  },
  "led-pl-l": {
    intro: "LED-vervangers voor lange PL-L-lampen met 2G11-fitting, zoals in kantoorarmaturen en inbouwpanelen van oudere generaties.",
    article: { slug: "pl-c-of-pl-s", title: "PL-C of PL-S: welke lamp heb ik nodig?" },
  },
  "gu10-spots": {
    intro: "LED-spots met GU10-fitting voor inbouwspots in winkels, horeca en kantoren. In de tabel staan de spots waarvan de lichtstroom bekend is.",
    article: { slug: "led-inbouwspots", title: "LED-inbouwspots voor bedrijven: hoeveel en welke?" },
  },
  "slimme-led-lampen": {
    intro: "Slimme lampen van Lighto met E27-, E14- en GU10-fitting, dimbaar en instelbaar via een app. Ze werken via wifi met Matter; u heeft een Matter-controller nodig, zoals een slimme speaker of hub.",
    article: { slug: "slimme-kantoorverlichting", title: "Slimme kantoorverlichting: wat loont en wat niet?" },
  },
};

const d = data as { source: string; fetchedAt: string; groups: Group[] };

export const productSource = d.source;
export const productsFetchedAt = d.fetchedAt;

export function getGroups(): Group[] {
  return d.groups;
}

export function getGroup(slug: string): Group | undefined {
  return d.groups.find((g) => g.slug === slug);
}

/** Producten met bekende lichtstroom en vermogen, op voorraad eerst, dan op vermogen. */
export function comparable(group: Group): Product[] {
  return group.products
    .filter((p) => p.lumen && p.watt)
    .sort((a, b) => Number(b.inStock) - Number(a.inStock) || (a.watt ?? 0) - (b.watt ?? 0) || (a.lumen ?? 0) - (b.lumen ?? 0) || (a.kelvin ?? 0) - (b.kelvin ?? 0));
}

/** De webshop toont prijzen incl. 21% btw; deze site toont zakelijk: excl. btw. */
export const VAT_RATE = 0.21;
export function exVat(price: number | null | undefined): number | null {
  return price == null ? null : Math.round((price / (1 + VAT_RATE)) * 100) / 100;
}

export function efficacy(p: Product) {
  return p.lumen && p.watt ? Math.round(p.lumen / p.watt) : null;
}

export function shortName(p: Product) {
  return p.specs.filter((s) => !/^(vervangt|EM|HF|Mains)/i.test(s)).slice(0, 2).join(" ");
}

/** Uitgelichte producten: op voorraad, hoogste lumen per watt, één kleurvariant per uitvoering. */
export function featured(group: Group, n = 3): Product[] {
  const seen = new Set<string>();
  return comparable(group)
    .filter((p) => p.inStock)
    .sort((a, b) => (efficacy(b) ?? 0) - (efficacy(a) ?? 0) || (a.price ?? 0) - (b.price ?? 0))
    .filter((p) => {
      const key = [p.fitting, p.watt, p.lumen, p.length, p.driver].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, n);
}

/** Eén uitgelicht product per groep, voor overzichten. */
export function featuredPerGroup(slugs?: string[]): { group: Group; product: Product }[] {
  return getGroups()
    .filter((g) => !slugs || slugs.includes(g.slug))
    .map((group) => ({ group, product: featured(group, 1)[0] }))
    .filter((x) => Boolean(x.product));
}

export function cardTitle(p: Product) {
  const type = p.specs[0]?.replace(/^LED lamp$/i, "LED-spot") ?? "";
  const size = p.length ? `${p.length} cm` : p.fitting && !type.includes(p.fitting) ? p.fitting : "";
  const fit = p.fitting && /^T[58]$/.test(p.fitting) ? p.fitting : "";
  return [p.brand, type, fit, size].filter(Boolean).join(" ");
}
