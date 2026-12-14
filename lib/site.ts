export const site = {
  name: "Lampenwijzer",
  url: "https://lampenwijzer.nl",
  tagline: "De juiste verlichting. Een betere keuze.",
  description:
    "Praktisch verlichtingsadvies voor bedrijven: TL en PL vervangen door LED, verlichting per toepassing, kennisbank en besparingscalculators.",
  owner: "Lampgoedkoop Pro",
  // Pas aan naar de definitieve URL van de zakelijke webshop.
  proUrl: process.env.NEXT_PUBLIC_PRO_URL ?? "https://gloeilampgoedkoop.nl",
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
      "De begrippen achter elke lampkeuze, uitgelegd zonder vakjargon en met de getallen die je nodig hebt.",
  },
  {
    slug: "vergelijken",
    title: "Verlichting vergelijken",
    short: "LED TL, spots en PL naast elkaar",
    intro:
      "Productgroepen naast elkaar, op specificaties die je kunt controleren: lumen per watt, levensduur, garantie en compatibiliteit.",
  },
  {
    slug: "energie-besparen",
    title: "Energie besparen",
    short: "Verbruik, terugverdientijd, TCO",
    intro:
      "Wat kost verlichting je bedrijf per jaar, en wanneer heb je een investering in LED terugverdiend.",
  },
];

export function clusterBySlug(slug: string) {
  return clusters.find((c) => c.slug === slug);
}
