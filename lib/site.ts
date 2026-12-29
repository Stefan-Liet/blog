export const site = {
  name: "Lampenwijzer",
  url: "https://www.lampenwijzer.nl",
  tagline: "De juiste verlichting. Een betere keuze.",
  description:
    "Praktisch verlichtingsadvies voor bedrijven: TL en PL vervangen door LED, verlichting per toepassing, kennisbank en besparingscalculators.",
  owner: "Lampgoedkoop Pro",
  proUrl: process.env.NEXT_PUBLIC_PRO_URL ?? "https://b2b.lampgoedkoop.nl",
};

export type Cluster = {
  slug: string;
  title: string;
  short: string;
  intro: string;
};

export const clusters: Cluster[] = [
  {
    slug: "overstappen-op-led",
    title: "Overstappen op LED",
    short: "TL, PL en halogeen vervangen",
    intro:
      "Van een bestaande TL- of PL-installatie naar LED: welke vervanger past, wat moet er aan het armatuur gebeuren en wat levert het op.",
  },
  {
    slug: "toepassingen",
    title: "Verlichting per toepassing",
    short: "Kantoor, magazijn, werkplaats, horeca",
    intro:
      "Elke ruimte vraagt iets anders: lichtniveau, lichtkleur, kleurweergave en verblinding. Per toepassing wat telt.",
  },
  {
    slug: "kennisbank",
    title: "Kennisbank",
    short: "Lumen, lux, Kelvin, CRI, IP",
    intro:
      "De begrippen achter elke lampkeuze, uitgelegd zonder vakjargon en met de getallen die u nodig heeft.",
  },
  {
    slug: "vergelijken",
    title: "Verlichting vergelijken",
    short: "LED TL, spots en PL naast elkaar",
    intro:
      "Productgroepen naast elkaar, op specificaties die u kunt controleren: lumen per watt, levensduur, garantie en compatibiliteit.",
  },
  {
    slug: "energie-besparen",
    title: "Energie besparen",
    short: "Verbruik, terugverdientijd, TCO",
    intro:
      "Wat kost verlichting uw bedrijf per jaar, en wanneer heeft u een investering in LED terugverdiend.",
  },
];

/** De kennisbank heeft een eigen overzicht; de overige onderwerpen staan onder /onderwerpen/. */
export const clusterHref = (slug: string) => (slug === "kennisbank" ? "/kennisbank/" : `/onderwerpen/${slug}/`);

export function clusterBySlug(slug: string) {
  return clusters.find((c) => c.slug === slug);
}

/**
 * Kerncijfers van Lampgoedkoop (Lampgoedkoop.nl B.V., Nijmegen), overgenomen van de over-ons-pagina van
 * gloeilampgoedkoop.nl (december 2026). Pas ze hier aan; ze verschijnen overal waar de TrustBar staat.
 * Bewust géén reviewscore of keurmerk: Trusted Shops toont het keurmerk nog als niet actief.
 */
export const trust = {
  facts: [
    { value: "Sinds 2012", label: "specialist in lampen en verlichting" },
    { value: "237.000+", label: "klanten" },
    { value: "800.000+", label: "bestellingen geleverd" },
    { value: "± 2.000", label: "producten op voorraad in Nijmegen" },
  ],
  company: "Lampgoedkoop.nl B.V., Nijmegen · KvK 56951795",
  /** Trusted Shops-ID (X…); zet NEXT_PUBLIC_TRUSTEDSHOPS_ID zodra het keurmerk actief is, dan verschijnt de trustbadge. */
  trustedShopsId: process.env.NEXT_PUBLIC_TRUSTEDSHOPS_ID ?? "",
};
