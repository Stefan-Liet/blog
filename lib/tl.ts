// TL → LED: buis kiezen, routes doorrekenen en een advies geven.
// Gedeeld door de keuzehulp (/tl-naar-led/) en de lichtplan-rekenkern, zodat beide dezelfde buis kiezen.
import fixturesData from "@/content/fixtures.json";
import { exVat, getGroup, type Product } from "@/lib/products";
import { RETROFIT_OLD_WATT, roomType } from "@/lib/lichtplan/norms";
import type { Fixture, RetrofitLamp } from "@/lib/lichtplan/types";

export type TlKey = "T8-60" | "T8-120" | "T8-150" | "T5-55" | "T5-85" | "T5-115" | "T5-145" | "T5-HO";
export type Ballast = "em" | "hf" | "onbekend";
export type Driver = "em" | "hf" | "mains";

export type TlType = {
  key: TlKey;
  family: "T8" | "T5";
  label: string;
  /** Lampvermogen van de TL-buis. */
  watt: number;
  length: number | null;
  /** Typische lichtstroom van een TL-buis (kleur 840) volgens fabrikantdatasheets. */
  lumen: number;
  /** Lengte van een LED-armatuur dat één-op-één op dezelfde plek past. */
  fixtureLength: 120 | 150 | null;
};

export const TL_TYPES: TlType[] = [
  { key: "T8-60", family: "T8", label: "T8, 60 cm (18 W)", watt: 18, length: 60, lumen: 1350, fixtureLength: null },
  { key: "T8-120", family: "T8", label: "T8, 120 cm (36 W)", watt: 36, length: 120, lumen: 3350, fixtureLength: 120 },
  { key: "T8-150", family: "T8", label: "T8, 150 cm (58 W)", watt: 58, length: 150, lumen: 5200, fixtureLength: 150 },
  { key: "T5-55", family: "T5", label: "T5, 55 cm (14 W)", watt: 14, length: 55, lumen: 1350, fixtureLength: null },
  { key: "T5-85", family: "T5", label: "T5, 85 cm (21 W)", watt: 21, length: 85, lumen: 2100, fixtureLength: null },
  { key: "T5-115", family: "T5", label: "T5, 115 cm (28 W)", watt: 28, length: 115, lumen: 2900, fixtureLength: 120 },
  { key: "T5-145", family: "T5", label: "T5, 145 cm (35 W)", watt: 35, length: 145, lumen: 3650, fixtureLength: 150 },
  { key: "T5-HO", family: "T5", label: "T5 HO (24, 39, 49, 54 of 80 W)", watt: 54, length: 115, lumen: 4450, fixtureLength: 120 },
];

export const tlType = (key: string) => TL_TYPES.find((t) => t.key === key) ?? TL_TYPES[1];

/**
 * Typisch systeemvermogen per buis (buis + voorschakelapparaat).
 * EM: zelfde waarden als de lichtplan-tool. HF T8: gangbare waarden voor elektronische voorschakelapparaten.
 * T5 werkt altijd op een elektronisch voorschakelapparaat.
 */
export function systemWatt(key: TlKey, ballast: Ballast): number {
  const t = tlType(key);
  if (t.family === "T8") {
    if (ballast === "hf") return ({ "T8-60": 19, "T8-120": 36, "T8-150": 55 } as Record<string, number>)[key];
    return RETROFIT_OLD_WATT[key];
  }
  if (key === "T5-HO") return 60;
  return RETROFIT_OLD_WATT[key];
}

/** Aanname: een ledbuis op een bestaand voorschakelapparaat (EM of HF) heeft ca. 10% extra verlies in dat apparaat. */
export const BALLAST_LOSS = 0.1;
/** Onder deze verhouding (LED-lumen / TL-lumen) waarschuwen we voor merkbaar minder licht. */
export const LUMEN_WARN = 0.8;

const driverOk = (p: Product, d: Driver) => (d === "hf" ? /hf/i.test(p.driver ?? "") : /mains|em/i.test(p.driver ?? ""));
const replacesWatt = (p: Product) => Number(/(\d+)\s*W/i.exec(p.replaces ?? "")?.[1] ?? NaN);

/**
 * Kies de LED-buis voor een TL-type. Selectie op 'vervangt … W' (de lengtes in de productdata zijn niet altijd juist),
 * daarna: op voorraad, gewenste lichtkleur, minstens 80% van de TL-lichtstroom, laagste prijs.
 */
export function selectTube(key: string, driver: Driver, kelvin: number): Product | null {
  const t = TL_TYPES.find((x) => x.key === key);
  if (!t || key === "T5-HO") return null;
  const group = getGroup(t.family === "T8" ? "led-tl-t8" : "led-tl-t5");
  if (!group) return null;
  const pool = group.products.filter((p) => p.lumen && p.watt && replacesWatt(p) === t.watt && driverOk(p, driver));
  if (!pool.length) return null;
  const ok = (p: Product) => (p.lumen ?? 0) >= t.lumen * LUMEN_WARN;
  return (
    [...pool].sort(
      (a, b) =>
        Number(b.inStock) - Number(a.inStock) ||
        Number(b.kelvin === kelvin) - Number(a.kelvin === kelvin) ||
        Number(ok(b)) - Number(ok(a)) ||
        (ok(a) ? (a.price ?? 0) - (b.price ?? 0) : (b.lumen ?? 0) - (a.lumen ?? 0)),
    )[0] ?? null
  );
}

/** Voor de lichtplan-rekenkern: welke buis hoort bij een ombouw-ruimte (geen info over het voorschakelapparaat). */
export function tubeForRetrofit(lamp: RetrofitLamp, kelvin: number): Product | null {
  return selectTube(lamp, "mains", kelvin) ?? selectTube(lamp, "hf", kelvin);
}

// ---------- Advies ----------

export type Condition = "goed" | "verouderd";
export type Env = "droog" | "vochtig";

export type TlInput = {
  tl: TlKey;
  ballast: Ballast;
  fixtures: number;
  perFixture: number;
  room: string;
  hours: number;
  condition: Condition;
  env: Env;
  waterproof: boolean;
  kelvin: 3000 | 4000 | 6500;
  kwhPrice: number;
  /** Montagekosten per armatuur, excl. btw. 0 = niet meegerekend. */
  labour: number;
};

export type RouteKey = "buis-em" | "buis-hf" | "mains" | "armatuur";

export type Route = {
  key: RouteKey;
  title: string;
  product: { name: string; sku: string | null; url: string | null; watt: number; lumen: number; kelvin: number | null; inStock: boolean; onRequest: boolean } | null;
  qty: number;
  /** Systeemvermogen per armatuur, nieuw. */
  wattPerFixture: number;
  kwh: number;
  cost: number;
  saving: number;
  materialExcl: number;
  labourExcl: number;
  invest: number;
  payback: number | null;
  lumenRatio: number;
  estimated: boolean;
  steps: string[];
  pros: string[];
  cons: string[];
};

export type Advice = {
  oldWattPerFixture: number;
  oldKwh: number;
  oldCost: number;
  routes: Route[];
  recommended: RouteKey | null;
  reasons: string[];
  notes: string[];
  noRoute: boolean;
};

const fixtures = (fixturesData as unknown as { fixtures: Fixture[] }).fixtures;
const fixtureById = (id: string) => fixtures.find((f) => f.id === id) ?? null;

/** Ruimtes waar mensen aan een beeldscherm werken: daar telt verblinding (UGR 19). */
export const SCREEN_ROOMS = ["kantoor", "vergaderruimte", "klaslokaal", "fijnwerk"];
const PANEL_ROOMS = ["kantoor", "vergaderruimte", "klaslokaal", "receptie", "kantine"];

function newFixture(inp: TlInput, t: TlType): Fixture | null {
  if (PANEL_ROOMS.includes(inp.room) && inp.env === "droog") {
    if ((t.key === "T8-60" || t.key === "T5-55") && inp.perFixture >= 3) return fixtureById("paneel-60x60-36w");
    if (t.fixtureLength === 120 && inp.perFixture >= 2) return fixtureById("paneel-30x120-40w");
  }
  if (t.fixtureLength === 120) return fixtureById(inp.perFixture >= 2 ? "waterdicht-t8-l12-tp-236d" : "waterdicht-t8-l12-tp-136d");
  if (t.fixtureLength === 150) return fixtureById(inp.perFixture >= 2 ? "waterdicht-t80-l15-tp-258d" : "waterdicht-t80-l15-tp-158d");
  return null;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const r0 = (x: number) => Math.round(x);

export function advise(inp: TlInput): Advice {
  const t = tlType(inp.tl);
  const ballast: Ballast = t.family === "T5" ? "hf" : inp.ballast;
  const tubes = inp.fixtures * inp.perFixture;
  const oldW = systemWatt(t.key, ballast) * inp.perFixture;
  const oldKwh = (oldW * inp.fixtures * inp.hours) / 1000;
  const oldCost = oldKwh * inp.kwhPrice;
  const oldLumen = t.lumen * inp.perFixture;
  const labourExcl = inp.labour * inp.fixtures;

  const finish = (r: Omit<Route, "kwh" | "cost" | "saving" | "invest" | "payback" | "labourExcl">, withLabour: boolean): Route => {
    const kwh = (r.wattPerFixture * inp.fixtures * inp.hours) / 1000;
    const cost = kwh * inp.kwhPrice;
    const saving = oldCost - cost;
    const lab = withLabour ? labourExcl : 0;
    const invest = r.materialExcl + lab;
    return { ...r, kwh: r0(kwh), cost: r0(cost), saving: r0(saving), labourExcl: r0(lab), invest: r0(invest), payback: saving > 0 && invest > 0 ? r1(invest / saving) : null };
  };

  const tubeRoute = (key: RouteKey, driver: Driver): Route | null => {
    const p = selectTube(t.key, driver, inp.kelvin);
    if (!p) return null;
    const loss = driver === "mains" ? 1 : 1 + BALLAST_LOSS;
    const price = exVat(p.price) ?? 0;
    const base = {
      key,
      product: { name: p.name, sku: p.sku, url: p.url, watt: p.watt ?? 0, lumen: p.lumen ?? 0, kelvin: p.kelvin, inStock: p.inStock, onRequest: false },
      qty: tubes,
      wattPerFixture: r1((p.watt ?? 0) * loss * inp.perFixture),
      materialExcl: r0(price * tubes),
      lumenRatio: ((p.lumen ?? 0) * inp.perFixture) / oldLumen,
      estimated: false,
    };
    if (key === "buis-em")
      return finish(
        {
          ...base,
          title: "LED-buis op het bestaande voorschakelapparaat",
          steps: ["Schakel de groep spanningsloos.", "Vervang de TL-buis door de LED-buis.", "Vervang de starter door een LED-starter (overbrugging)."],
          pros: ["Laagste investering, zelf uit te voeren", "Armatuur blijft hangen; geen bekabeling aanpassen"],
          cons: ["Het oude voorschakelapparaat blijft stroom verbruiken", "Oud armatuur: reflector en kap worden niet beter"],
        },
        false,
      );
    if (key === "buis-hf")
      return finish(
        {
          ...base,
          title: "LED-buis voor het bestaande HF-voorschakelapparaat",
          steps: [
            "Lees merk en type van het voorschakelapparaat af (sticker in het armatuur).",
            "Controleer of de LED-buis met dat type werkt; HF-buizen werken niet op elk apparaat.",
            "Vervang de buis. Geen bekabeling aanpassen.",
          ],
          pros: ["Geen elektricien nodig", "Snel per armatuur te doen"],
          cons: ["Werkt alleen op compatibele voorschakelapparaten", "Valt het voorschakelapparaat later uit, dan alsnog ombouwen", "Duurdere buis dan de netspanningsvariant"],
        },
        false,
      );
    return finish(
      {
        ...base,
        title: "Ombouwen naar netspanning",
        steps: [
          "Laat een installateur het voorschakelapparaat (en de starter) verwijderen en de fittingen direct op 230 V aansluiten.",
          "Plaats de LED-buis voor netspanning.",
          "Markeer het armatuur: hierin passen alleen nog LED-buizen.",
        ],
        pros: ["Laagste verbruik: geen verlies in een voorschakelapparaat", "Geen storingen meer door oude voorschakelapparaten"],
        cons: ["Werk voor een installateur", "Wie het armatuur ombouwt, is verantwoordelijk voor de veiligheid ervan (CE)"],
      },
      true,
    );
  };

  const routes: Route[] = [];
  if (t.family === "T8" && ballast !== "hf") {
    const r = tubeRoute("buis-em", "em");
    if (r) routes.push(r);
  }
  if (t.family === "T5" || (t.family === "T8" && ballast === "hf")) {
    const r = tubeRoute("buis-hf", "hf");
    if (r) routes.push(r);
  }
  const m = tubeRoute("mains", "mains");
  if (m) routes.push(m);

  const f = newFixture(inp, t);
  if (f) {
    const unit = exVat(f.price ?? f.estimatePrice ?? null) ?? 0;
    const estimated = f.price == null;
    routes.push(
      finish(
        {
          key: "armatuur",
          title: f.kind === "paneel" ? "Nieuw LED-paneel" : "Nieuw LED-armatuur",
          product: { name: f.name, sku: f.sku, url: f.url, watt: f.watt, lumen: f.lumen, kelvin: null, inStock: f.inStock, onRequest: f.onRequest },
          qty: inp.fixtures,
          wattPerFixture: f.watt,
          materialExcl: r0(unit * inp.fixtures),
          lumenRatio: f.lumen / oldLumen,
          estimated,
          steps: ["Laat het oude armatuur demonteren en afvoeren.", "Monteer het nieuwe LED-armatuur op dezelfde aansluiting.", "Controleer het lichtniveau na oplevering."],
          pros: [
            "Laagste verbruik en nieuwe garantie op het hele armatuur",
            f.kind === "paneel" ? "Gelijkmatig licht, geschikt voor beeldschermwerk" : "Waterdicht (IP65): ook voor vochtige of stoffige ruimtes",
          ],
          cons: ["Hoogste investering", "Montage door een installateur"],
        },
        true,
      ),
    );
  }

  // Advies
  const reasons: string[] = [];
  const has = (k: RouteKey) => routes.some((r) => r.key === k);
  let rec: RouteKey | null = null;
  const pick = (k: RouteKey, why: string) => {
    if (!rec && has(k)) {
      rec = k;
      reasons.push(why);
    }
  };
  const noTube = !has("buis-em") && !has("buis-hf") && !has("mains");
  if (noTube) pick("armatuur", t.key === "T5-HO" ? "Voor T5 HO-buizen bestaan geen goede LED-buizen in ons assortiment; een nieuw armatuur is de logische stap." : `Voor ${t.label} hebben we geen passende LED-buis; een nieuw armatuur is de logische stap.`);
  if (inp.condition === "verouderd") pick("armatuur", "Uw armaturen zijn verouderd. Een nieuwe buis in een vergeeld of beschadigd armatuur geeft minder licht en de volgende storing komt dan van het armatuur zelf.");
  if (inp.env === "vochtig" && !inp.waterproof) pick("armatuur", "De ruimte is vochtig of stoffig en de huidige armaturen zijn niet waterdicht. Kies dan een IP65-armatuur.");
  if (SCREEN_ROOMS.includes(inp.room) && f?.kind === "paneel") pick("armatuur", "Hier wordt aan beeldschermen gewerkt. Een LED-buis in een oud armatuur haalt de verblindingseis (UGR 19) meestal niet; een nieuw paneel of armatuur wel.");
  if (t.family === "T8" && ballast !== "hf") pick("buis-em", ballast === "onbekend" ? "Bij T8 zit meestal een magnetisch voorschakelapparaat met starter. Dan is een LED-buis met LED-starter de snelste en goedkoopste overstap. Ziet u geen starter, kies dan hierboven 'Geen starter (HF)'." : "Uw T8-armaturen hebben een starter. Een LED-buis met LED-starter is de snelste en goedkoopste overstap.");
  if (t.family === "T8" && ballast === "hf") pick("mains", "Voor T8 op een elektronisch voorschakelapparaat hebben we geen HF-buis. Ombouwen naar netspanning geeft het laagste verbruik.");
  if (t.family === "T5") pick("buis-hf", "T5 werkt altijd op een elektronisch voorschakelapparaat. Een HF-ledbuis past zonder ombouw, mits het apparaat compatibel is.");
  if (!rec) pick("mains", "Ombouwen naar netspanning geeft het laagste verbruik.");
  if (!rec) pick("armatuur", "Een nieuw armatuur is de enige route die we kunnen doorrekenen.");

  const notes: string[] = [];
  if (t.family === "T8" && inp.hours > 1600)
    notes.push("Energiebesparingsplicht: bij meer dan 1.600 branduren per jaar is TL8 vervangen door LED een erkende maatregel (GF2). Valt uw locatie onder de plicht, dan moet u deze maatregel nemen.");
  if (t.family === "T5" && inp.hours > 6100) notes.push("Energiebesparingsplicht: bij meer dan 6.100 branduren per jaar is TL5 vervangen door LED een erkende maatregel (GF3).");
  if (SCREEN_ROOMS.includes(inp.room) && f?.kind !== "paneel")
    notes.push("Wordt hier aan beeldschermen gewerkt? Dan geldt een verblindingseis (UGR 19). Laat met een lichtplan controleren of de gekozen oplossing die haalt.");
  notes.push("Sinds 24 augustus 2023 mogen T5- en T8-TL-buizen niet meer op de Europese markt worden gebracht. Bestaande voorraad raakt op; vervangen bij een defect wordt lastiger.");
  for (const r of routes) {
    if (r.lumenRatio < LUMEN_WARN)
      r.cons.push(
        r.key === "armatuur"
          ? `Armatuurlumen is ${Math.round(r.lumenRatio * 100)}% van de kale TL-lumen. Een TL-armatuur verliest zelf ook licht in reflector en kap, dus in de praktijk is het verschil kleiner. Twijfelt u, laat dan een lichtplan maken.`
          : `Geeft ${Math.round(r.lumenRatio * 100)}% van de lichtstroom van de TL-buis. LED straalt gericht, dus onder het armatuur is het verschil kleiner, maar reken op minder licht.`,
      );
  }

  return { oldWattPerFixture: r1(oldW), oldKwh: r0(oldKwh), oldCost: r0(oldCost), routes, recommended: rec, reasons, notes, noRoute: routes.length === 0 };
}

export const defaultHours = (room: string) => roomType(room).hours;
