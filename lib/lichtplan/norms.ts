// Ruimtesoorten met eisen uit NEN-EN 12464-1:2021 (verlichting van werkplekken binnen).
// lux: gemiddelde verlichtingssterkte op het werkvlak; task: op de werkplek zelf.
// workplane: hoogte van het werkvlak (0 = vloer, voor verkeersruimtes en opslag).
// reflect: "licht" = lichte wanden en plafond (kantoor), "industrieel" = donkerder, vuiler.

export type RoomType = {
  key: string;
  label: string;
  lux: number;
  task: number;
  ugr: number;
  ra: number;
  u0: number;
  workplane: number;
  reflect: "licht" | "industrieel";
  hours: number;
  defaultCeiling: number;
  dirty?: boolean;
};

export const ROOM_TYPES: RoomType[] = [
  { key: "kantoor", label: "Kantoor (bureauwerk)", lux: 500, task: 500, ugr: 19, ra: 80, u0: 0.6, workplane: 0.75, reflect: "licht", hours: 2500, defaultCeiling: 2.7 },
  { key: "vergaderruimte", label: "Vergaderruimte", lux: 500, task: 500, ugr: 19, ra: 80, u0: 0.6, workplane: 0.75, reflect: "licht", hours: 1500, defaultCeiling: 2.7 },
  { key: "receptie", label: "Receptie / balie", lux: 300, task: 300, ugr: 22, ra: 80, u0: 0.6, workplane: 0.75, reflect: "licht", hours: 2500, defaultCeiling: 2.7 },
  { key: "kantine", label: "Kantine, pantry of horeca (zelfbediening)", lux: 200, task: 200, ugr: 22, ra: 80, u0: 0.4, workplane: 0.75, reflect: "licht", hours: 2000, defaultCeiling: 2.7 },
  { key: "klaslokaal", label: "Klaslokaal / trainingsruimte", lux: 500, task: 500, ugr: 19, ra: 80, u0: 0.6, workplane: 0.75, reflect: "licht", hours: 1800, defaultCeiling: 3 },
  { key: "winkel", label: "Winkel / verkoopruimte", lux: 300, task: 500, ugr: 22, ra: 80, u0: 0.4, workplane: 0.85, reflect: "licht", hours: 3000, defaultCeiling: 3 },
  { key: "keuken", label: "Bedrijfskeuken (horeca)", lux: 500, task: 500, ugr: 22, ra: 80, u0: 0.6, workplane: 0.85, reflect: "licht", hours: 3000, defaultCeiling: 2.7 },
  { key: "showroom", label: "Showroom / tentoonstellingsruimte", lux: 300, task: 300, ugr: 22, ra: 80, u0: 0.4, workplane: 0.85, reflect: "licht", hours: 3000, defaultCeiling: 4 },
  { key: "gang", label: "Gang / verkeersruimte", lux: 100, task: 100, ugr: 28, ra: 40, u0: 0.4, workplane: 0, reflect: "licht", hours: 3000, defaultCeiling: 2.7 },
  { key: "sanitair", label: "Toilet / sanitair", lux: 200, task: 200, ugr: 25, ra: 80, u0: 0.4, workplane: 0, reflect: "licht", hours: 1500, defaultCeiling: 2.6 },
  { key: "technisch", label: "Technische ruimte", lux: 200, task: 200, ugr: 25, ra: 60, u0: 0.4, workplane: 0, reflect: "industrieel", hours: 500, defaultCeiling: 3 },
  { key: "opslag", label: "Magazijn (opslag)", lux: 150, task: 150, ugr: 25, ra: 60, u0: 0.4, workplane: 0, reflect: "industrieel", hours: 3000, defaultCeiling: 7 },
  { key: "orderpick", label: "Magazijn met orderpicking", lux: 300, task: 300, ugr: 25, ra: 60, u0: 0.6, workplane: 0.85, reflect: "industrieel", hours: 3500, defaultCeiling: 7 },
  { key: "werkplaats", label: "Werkplaats algemeen", lux: 300, task: 500, ugr: 25, ra: 80, u0: 0.6, workplane: 0.85, reflect: "industrieel", hours: 2500, defaultCeiling: 4.5, dirty: true },
  { key: "fijnwerk", label: "Werkplaats fijn werk / montage", lux: 500, task: 750, ugr: 19, ra: 80, u0: 0.7, workplane: 0.85, reflect: "industrieel", hours: 2500, defaultCeiling: 4 },
  { key: "productiehal", label: "Productiehal", lux: 300, task: 300, ugr: 25, ra: 80, u0: 0.6, workplane: 0.85, reflect: "industrieel", hours: 4000, defaultCeiling: 8, dirty: true },
  { key: "parkeergarage", label: "Parkeergarage / laaddock", lux: 75, task: 150, ugr: 28, ra: 40, u0: 0.4, workplane: 0, reflect: "industrieel", hours: 4000, defaultCeiling: 3, dirty: true },
];

export function roomType(key: string): RoomType {
  return ROOM_TYPES.find((t) => t.key === key) ?? ROOM_TYPES[0];
}

// Benuttingsfactor (UF) als functie van de ruimte-index k, voor drie soorten lichtverdeling.
// Waarden zijn typerend voor reflecties 70/50/20 (licht) en 50/30/20 (industrieel).
const K = [0.6, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5];
const UF = {
  "breed-licht": [0.45, 0.53, 0.59, 0.65, 0.69, 0.75, 0.79, 0.82, 0.86, 0.88],
  "breed-industrieel": [0.38, 0.45, 0.51, 0.57, 0.61, 0.67, 0.71, 0.74, 0.78, 0.81],
  "smal-licht": [0.58, 0.65, 0.7, 0.75, 0.78, 0.83, 0.86, 0.88, 0.9, 0.92],
  "smal-industrieel": [0.55, 0.62, 0.67, 0.72, 0.75, 0.8, 0.83, 0.85, 0.88, 0.9],
} as const;

export function utilisation(k: number, distribution: "breed" | "smal", reflect: "licht" | "industrieel"): number {
  const t = UF[`${distribution}-${reflect}`];
  if (k <= K[0]) return t[0] * Math.max(0.5, k / K[0]);
  if (k >= K[K.length - 1]) return t[t.length - 1];
  const i = K.findIndex((v) => v >= k);
  const f = (k - K[i - 1]) / (K[i] - K[i - 1]);
  return t[i - 1] + f * (t[i] - t[i - 1]);
}

/** Onderhoudsfactor: vervuiling en lichtterugval over de levensduur. */
export const maintenance = (dirty?: boolean) => (dirty ? 0.7 : 0.8);

/** Maximale onderlinge afstand als veelvoud van de nuttige hoogte (spacing-to-height ratio). */
export const maxSpacingRatio = (distribution: "breed" | "smal") => (distribution === "breed" ? 1.5 : 1.0);

/** Vermogen van bestaande lampen inclusief voorschakelapparaat, voor de besparing bij ombouwen. */
export const RETROFIT_OLD_WATT: Record<string, number> = {
  "T8-60": 18 * 1.25,
  "T8-120": 36 * 1.25,
  "T8-150": 58 * 1.2,
  "T5-55": 14 * 1.1,
  "T5-85": 21 * 1.1,
  "T5-115": 28 * 1.1,
  "T5-145": 35 * 1.1,
  "PL-C": 26 * 1.15,
  "PL-L": 36 * 1.15,
};

export const RETROFIT_LABELS: Record<string, string> = {
  "T8-60": "T8 TL-buis 60 cm (18W)",
  "T8-120": "T8 TL-buis 120 cm (36W)",
  "T8-150": "T8 TL-buis 150 cm (58W)",
  "T5-55": "T5 TL-buis 55 cm (14W)",
  "T5-85": "T5 TL-buis 85 cm (21W)",
  "T5-115": "T5 TL-buis 115 cm (28W)",
  "T5-145": "T5 TL-buis 145 cm (35W)",
  "PL-C": "PL-C-lamp (26W)",
  "PL-L": "PL-L-lamp (36W)",
};

export const CEILING_LABELS: Record<string, string> = {
  systeemplafond: "Systeemplafond (60x60 tegels)",
  gips: "Verlaagd dicht plafond (gips)",
  beton: "Beton / vast plafond",
  open: "Open hal / dakconstructie",
};

/** Welke montagewijzen passen bij welk plafond. */
export const CEILING_MOUNTS: Record<string, string[]> = {
  systeemplafond: ["systeemplafond", "inbouw"],
  gips: ["inbouw", "opbouw"],
  beton: ["opbouw"],
  open: ["pendel", "opbouw"],
};

/** Ruimtes waar we railverlichting als extra optie laten zien: winkels, kantoren, horeca en ontvangst. */
/** Ruimtes waar mensen verblijven: hier bieden we vóór het afronden een verzorgdere uitvoering aan. */
export const STAY_TYPES = ["kantoor", "vergaderruimte", "receptie", "kantine", "klaslokaal", "winkel", "showroom"];

/**
 * Conventionele verlichting per armatuursoort, in lumen per watt inclusief voorschakelapparaat en armatuur
 * (dezelfde waarden als bij "huidige verlichting"): TL/PL 48, HPI 50, halogeen 12.
 */
export const CONVENTIONAL: Record<string, { eff: number; label: string }> = {
  paneel: { eff: 48, label: "TL-armaturen" },
  waterdicht: { eff: 48, label: "TL-armaturen" },
  lichtlijn: { eff: 48, label: "TL-armaturen" },
  downlight: { eff: 48, label: "PL-downlights" },
  spot: { eff: 12, label: "halogeenspots" },
  rail: { eff: 12, label: "halogeenspots" },
  highbay: { eff: 50, label: "HPI-halarmaturen" },
};

export const RAIL_COLORS: Record<string, string> = { wit: "Wit", zwart: "Zwart" };
export const RAIL_SPOTS: Record<string, string> = {
  basis: "Railspot GU10, basis",
  d56: "LED-railspot ⌀56 mm",
  d44: "LED-railspot ⌀44 mm",
  d40: "LED-railspot ⌀40 mm",
};

export const RAIL_OPTION_TYPES = ["kantoor", "vergaderruimte", "receptie", "kantine", "winkel", "showroom"];

export const KIND_LABELS: Record<string, string> = {
  auto: "Automatisch (beste keuze)",
  paneel: "LED-panelen",
  downlight: "Downlights",
  spot: "Inbouwspots (GU10)",
  rail: "Railverlichting (1-fase, met spots)",
  waterdicht: "Waterdichte armaturen",
  lichtlijn: "Lichtlijnen",
  highbay: "Highbays",
};

/**
 * Huidige verlichting, om de besparing van een nieuw LED-plan te schatten. eff is het systeemrendement
 * van het oude armatuur in lumen per watt (lamp, voorschakelapparaat en armatuurverlies samen).
 * Het oude verbruik = de lichtstroom van het nieuwe plan / eff: zelfde licht, oude techniek.
 */
export const CURRENT_SYSTEMS: { key: string; label: string; eff: number | null }[] = [
  { key: "onbekend", label: "Weet ik niet / nieuwbouw", eff: null },
  { key: "tl-t8", label: "TL-armaturen T8 (oudere, conventionele)", eff: 48 },
  { key: "tl-t5", label: "TL-armaturen T5 (HF)", eff: 65 },
  { key: "hpi", label: "Hal-armaturen (HPI, metaalhalide, SON)", eff: 50 },
  { key: "halogeen", label: "Halogeen- of gloeilampspots", eff: 12 },
  { key: "led-oud", label: "Oudere LED (van voor 2018)", eff: 85 },
];

export const currentSystem = (key?: string) => CURRENT_SYSTEMS.find((c) => c.key === key) ?? CURRENT_SYSTEMS[0];
