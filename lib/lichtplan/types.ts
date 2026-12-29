// Gedeelde types van de lichtplan-tool. Alle maten in meters; x naar rechts, y naar beneden.

export type CeilingType = "systeemplafond" | "gips" | "beton" | "open";
export type Environment = "normaal" | "vochtig";
export type FixtureKind = "paneel" | "downlight" | "spot" | "waterdicht" | "lichtlijn" | "highbay" | "rail";
export type Preference = "auto" | FixtureKind;
export type CurrentSystem = "onbekend" | "tl-t8" | "tl-t5" | "hpi" | "halogeen" | "led-oud";
export type RetrofitLamp = "T8-60" | "T8-120" | "T8-150" | "T5-55" | "T5-85" | "T5-115" | "T5-145" | "PL-C" | "PL-L";

export type Room = {
  id: string;
  name: string;
  type: string; // sleutel uit ROOM_TYPES
  x: number;
  y: number;
  w: number;
  h: number;
  ceilingHeight: number;
  ceilingType: CeilingType;
  environment: Environment;
  preference: Preference;
  mode: "nieuw" | "ombouwen";
  retrofit?: { count: number; lamp: RetrofitLamp; perFixture: number };
};

/** Uitvoering van railverlichting: kleur van rail en spots, en het type railspot (alle met GU10-fitting). */
export type RailStyle = { color: "wit" | "zwart"; spot: "basis" | "d56" | "d44" | "d40" };

export type Workstation = { id: string; label: string; x: number; y: number; w: number; h: number };

/**
 * Elementen op de plattegrond naast ruimtes en werkplekken.
 * muur en obstakel (kast, stelling, machine) houden licht tegen tot hun hoogte;
 * kabelgoot bepaalt waar lichtlijnen en highbays bij voorkeur hangen;
 * stopcontact en schakelaar zijn informatie voor de installatie (schakelgroepen, aansluitpunten).
 */
export type ObjectKind = "muur" | "obstakel" | "kabelgoot" | "stopcontact" | "schakelaar";
export type PlanObject = { id: string; kind: ObjectKind; label: string; x: number; y: number; w: number; h: number; height?: number };

export type ProjectInput = {
  version: 1;
  canvas: { width: number; height: number };
  background?: { widthPx: number; heightPx: number; pxPerM: number } | null;
  settings: { kwhPrice: number; kelvin: 3000 | 4000 | 5000 | 6500; current?: CurrentSystem; rail?: RailStyle };
  rooms: Room[];
  workstations: Workstation[];
  objects?: PlanObject[];
};

export type Fixture = {
  id: string;
  sku: string | null;
  kind: FixtureKind;
  name: string;
  watt: number;
  lumen: number;
  lumenEstimated: boolean;
  ip: number;
  ugr19: boolean;
  mounts: string[];
  minHeight: number;
  maxHeight: number;
  distribution: "breed" | "smal";
  price: number | null;
  estimatePrice?: number;
  inStock: boolean;
  url: string | null;
  image: string | null;
  source: string | null;
  onRequest: boolean;
  /** Vaste lichtkleur van een armatuur met geïntegreerde LED (bijv. downlights); ontbreekt als de lichtkleur kiesbaar is. */
  kelvin?: number;
  /**
   * Armatuur dat uit losse artikelen bestaat (behuizing + buis of lamp). De offerte krijgt dan
   * een regel per onderdeel; price is de som. variants: dezelfde buis of lamp in een andere lichtkleur.
   */
  parts?: FixturePart[];
};

export type FixturePart = {
  sku: string;
  name: string;
  qty: number;
  price: number | null;
  url: string | null;
  inStock: boolean;
  image?: string | null;
  variants?: Record<string, PartVariant>;
  /** Keuze van de klant: railColor (sleutel = kleur) of railSpot (sleutel = spot-kleur). */
  styleBy?: "railColor" | "railSpot";
  styles?: Record<string, PartVariant>;
};

export type PartVariant = { sku: string; name: string; price: number | null; url: string | null; inStock: boolean; image?: string | null };

export type PlacedFixture = { x: number; y: number };

export type WorkstationResult = { id: string; label: string; lux: number; target: number; ok: boolean };

export type RoomResult = {
  roomId: string;
  name: string;
  typeLabel: string;
  area: number;
  mode: "nieuw" | "ombouwen";
  targetLux: number;
  achievedLux: number | null;
  uniformity: number | null;
  ugrMax: number;
  /** Normeisen en uitkomst voor gelijkmatigheid, verblinding en kleurweergave (sinds versie 2 van de rapportage). */
  u0Target?: number;
  raMin?: number;
  ugrOk?: boolean | null;
  fixture: { id: string; name: string; sku: string | null; watt: number; lumen: number; onRequest: boolean } | null;
  count: number;
  positions: PlacedFixture[];
  workstations: WorkstationResult[];
  watt: number;
  kwhPerYear: number;
  costPerYear: number;
  oldKwhPerYear: number | null;
  /** Verbruik bij dezelfde hoeveelheid licht met conventionele verlichting (TL, PL, halogeen of HPI). */
  conventionalKwhPerYear?: number | null;
  upgrade?: RoomUpgrade;
  warnings: string[];
  /** Alternatief naast het hoofdplan, bijvoorbeeld railverlichting in een winkel of kantoor. Telt niet mee in de totalen. */
  option?: RoomOption;
  /** Het gekozen armatuur komt niet uit ons assortiment (op aanvraag) en waarom. */
  sourcing?: "assortiment" | "op-aanvraag-wens" | "op-aanvraag-techniek";
  /** Installatie-informatie als de bezoeker kabelgoten, schakelaars of stopcontacten intekende. */
  install?: RoomInstall;
};

export type RoomInstall = {
  /** Armaturen die op een kabelgoot zijn uitgelijnd, en de geschatte kabellengte van armatuur naar goot. */
  onTray: number;
  trayCableMeters: number | null;
  /** Schakelgroepen: elk armatuur bij de dichtstbijzijnde schakelaar in de ruimte. */
  switches: { label: string; fixtures: number }[];
  sockets: number;
  obstacles: number;
};

/** Een verzorgdere uitvoering voor ruimtes waar mensen verblijven, aangeboden vóór het afronden. */
export type RoomUpgrade = { preference: FixtureKind; label: string; fixtureName: string; image: string | null; count: number; achievedLux: number; watt: number; priceExcl: number; extraExcl: number; onRequest: boolean };

export type RoomOption = {
  kind: "rail";
  /** alternatief: vervangt het hoofdplan en haalt de norm. aanvulling: sfeer- en accentlicht naast het hoofdplan. */
  role: "alternatief" | "aanvulling";
  fixtureName: string;
  count: number;
  achievedLux: number | null;
  uniformity: number | null;
  watt: number;
  priceExcl: number;
  lines: QuoteLine[];
};

export type QuoteLine = {
  sku: string | null;
  name: string;
  qty: number;
  unitPrice: number | null; // incl. btw, zoals in de webshop
  onRequest: boolean;
  url: string | null;
  /** Leverbaar volgens de webshop; ontbreekt bij oudere opgeslagen plannen. */
  inStock?: boolean;
  /** Productfoto ter illustratie (webshop). */
  image?: string | null;
};

export type Plan = {
  version: 1;
  rooms: RoomResult[];
  lines: QuoteLine[];
  totals: {
    fixtures: number;
    watt: number;
    kwhPerYear: number;
    costPerYear: number;
    savingPerYear: number | null;
    /** Verbruik van de huidige verlichting, als de bezoeker die heeft opgegeven. */
    oldKwhPerYear?: number | null;
    kwhSavedPerYear?: number | null;
    conventionalKwhPerYear?: number | null;
    /** Terugverdientijd in jaren op basis van de materiaalkosten excl. btw. */
    paybackYears?: number | null;
    priceIncl: number;
    priceExcl: number;
    hasOnRequest: boolean;
  };
};
