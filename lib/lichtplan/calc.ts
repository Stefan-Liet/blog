// Rekenmodule: maakt van een ingetekende plattegrond een indicatief lichtplan.
// Methode: lumenmethode voor het aantal armaturen, een regelmatig raster voor de plaatsing en een
// punt-voor-punt controle (direct licht, geschaald op het gemiddelde) voor gelijkmatigheid en werkplekken.
// Indicatief: een medewerker controleert elk plan voordat de definitieve offerte uitgaat.
import fixturesData from "@/content/fixtures.json";
import { getGroup, type Product } from "@/lib/products";
import { tubeForRetrofit } from "@/lib/tl";
import {
  CEILING_MOUNTS,
  CONVENTIONAL,
  KIND_LABELS,
  RAIL_OPTION_TYPES,
  RETROFIT_LABELS,
  RETROFIT_OLD_WATT,
  STAY_TYPES,
  currentSystem,
  maintenance,
  maxSpacingRatio,
  roomType,
  utilisation,
} from "./norms";
import type { Fixture, Plan, PlacedFixture, PlanObject, ProjectInput, QuoteLine, RetrofitLamp, Room, RailStyle, FixturePart, PartVariant, RoomInstall, RoomOption, RoomResult, RoomUpgrade, Workstation, WorkstationResult } from "./types";

export const FIXTURES = (fixturesData as { fixtures: Fixture[] }).fixtures;

const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;

/** Montagehoogte: in een open hal hangen armaturen ca. 0,5 m onder de constructie. */
export function mountHeight(room: Room) {
  return room.ceilingType === "open" ? Math.max(2.5, room.ceilingHeight - 0.5) : room.ceilingHeight;
}

export function candidates(room: Room): Fixture[] {
  const t = roomType(room.type);
  const mh = mountHeight(room);
  const mounts = CEILING_MOUNTS[room.ceilingType] ?? ["opbouw"];
  // Vochtige of stoffige ruimtes (en vuile omgevingen zoals werkplaatsen) vragen minimaal IP54.
  const needIp = room.environment === "vochtig" || Boolean(t.dirty);
  return FIXTURES.filter(
    (f) =>
      f.mounts.some((m) => mounts.includes(m)) &&
      mh >= f.minHeight &&
      mh <= f.maxHeight &&
      (!needIp || f.ip >= 54) &&
      (room.preference === "auto" || f.kind === room.preference),
  );
}

type Layout = { positions: PlacedFixture[]; avg: number; u0: number; ws: WorkstationResult[] };

/** Een object dat licht tegenhoudt: rechthoek op de plattegrond met een hoogte boven de vloer. */
type Blocker = { x0: number; y0: number; x1: number; y1: number; top: number };

/** Standaardhoogte als de bezoeker niets opgeeft: een muur loopt tot het plafond, een kast of stelling 2 m. */
export function objectHeight(o: PlanObject, room: Room) {
  if (o.kind === "muur") return Math.min(o.height ?? room.ceilingHeight, room.ceilingHeight);
  if (o.kind === "obstakel") return Math.min(o.height ?? 2, room.ceilingHeight);
  return 0;
}

const overlaps = (room: Room, o: PlanObject) => o.x < room.x + room.w && o.x + o.w > room.x && o.y < room.y + room.h && o.y + o.h > room.y;
const centerIn = (room: Room, o: PlanObject) => {
  const cx = o.x + o.w / 2;
  const cy = o.y + o.h / 2;
  return cx >= room.x && cx <= room.x + room.w && cy >= room.y && cy <= room.y + room.h;
};

function blockersFor(room: Room, objects: PlanObject[], workplane: number): Blocker[] {
  return objects
    .filter((o) => (o.kind === "muur" || o.kind === "obstakel") && overlaps(room, o))
    .map((o) => ({ x0: o.x, y0: o.y, x1: o.x + o.w, y1: o.y + o.h, top: objectHeight(o, room) }))
    .filter((b) => b.top > workplane + 0.05)
    .slice(0, 60);
}

/**
 * Valt het licht van een armatuur (hoogte mh) op een punt (hoogte wp) door een object heen?
 * De lichtstraal daalt; binnen de rechthoek is hij het laagst waar hij eruit gaat (Liang-Barsky).
 */
function blocked(fx: number, fy: number, px: number, py: number, mh: number, wp: number, bs: Blocker[]) {
  const dx = px - fx;
  const dy = py - fy;
  for (const b of bs) {
    let t0 = 0;
    let t1 = 1;
    const clip = (p: number, q: number) => {
      if (p === 0) return q >= 0;
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
      return true;
    };
    if (clip(-dx, fx - b.x0) && clip(dx, b.x1 - fx) && clip(-dy, fy - b.y0) && clip(dy, b.y1 - fy) && t0 <= t1) {
      const z = mh + (wp - mh) * t1;
      if (z < b.top) return true;
    }
  }
  return false;
}

/** Direct licht in een punt, als relatieve maat (lambertiaans of smaller bundelend), met schaduw van objecten. */
function direct(positions: PlacedFixture[], mh: number, wp: number, px: number, py: number, m: number, bs: Blocker[] = []) {
  const h = Math.max(0.3, mh - wp);
  let e = 0;
  for (const f of positions) {
    if (bs.length && blocked(f.x, f.y, px, py, mh, wp, bs)) continue;
    const d2 = (f.x - px) ** 2 + (f.y - py) ** 2 + h * h;
    const cos = h / Math.sqrt(d2);
    e += Math.pow(cos, m + 1) / d2;
  }
  return e;
}

/** Armaturen die midden in een muur of hoge kast tot aan het plafond zouden komen, schuiven we ernaast. */
function nudge(p: PlacedFixture, bs: Blocker[], mh: number, room: Room): PlacedFixture {
  let { x, y } = p;
  for (const b of bs) {
    if (b.top < mh - 0.3) continue;
    if (x < b.x0 - 0.2 || x > b.x1 + 0.2 || y < b.y0 - 0.2 || y > b.y1 + 0.2) continue;
    const moves = [
      { d: x - (b.x0 - 0.3), x: b.x0 - 0.3, y },
      { d: b.x1 + 0.3 - x, x: b.x1 + 0.3, y },
      { d: y - (b.y0 - 0.3), x, y: b.y0 - 0.3 },
      { d: b.y1 + 0.3 - y, x, y: b.y1 + 0.3 },
    ].filter((m) => m.x > room.x && m.x < room.x + room.w && m.y > room.y && m.y < room.y + room.h);
    moves.sort((a, c) => a.d - c.d);
    if (moves[0]) ({ x, y } = moves[0]);
  }
  return { x: round(x, 2), y: round(y, 2) };
}

function gridPositions(room: Room, nx: number, ny: number): PlacedFixture[] {
  const out: PlacedFixture[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) out.push({ x: round(room.x + ((i + 0.5) * room.w) / nx, 2), y: round(room.y + ((j + 0.5) * room.h) / ny, 2) });
  return out;
}

/** Kabelgoten in een ruimte, als lijnen in één richting (de richting met de meeste goten). */
type Trays = { dir: "h" | "v"; lines: { at: number; from: number; to: number }[] };

function traysFor(room: Room, objects: PlanObject[]): Trays | null {
  const ts = objects.filter((o) => o.kind === "kabelgoot" && overlaps(room, o));
  if (!ts.length) return null;
  const h = ts.filter((o) => o.w >= o.h).map((o) => ({ at: o.y + o.h / 2, from: Math.max(room.x, o.x), to: Math.min(room.x + room.w, o.x + o.w) }));
  const v = ts.filter((o) => o.w < o.h).map((o) => ({ at: o.x + o.w / 2, from: Math.max(room.y, o.y), to: Math.min(room.y + room.h, o.y + o.h) }));
  const pick = h.length >= v.length ? { dir: "h" as const, lines: h } : { dir: "v" as const, lines: v };
  pick.lines = pick.lines.filter((l) => l.to - l.from >= 0.5).sort((a, b) => a.at - b.at);
  return pick.lines.length ? pick : null;
}

function trayPositions(t: Trays, n: number): PlacedFixture[] {
  const out: PlacedFixture[] = [];
  for (const l of t.lines)
    for (let i = 0; i < n; i++) {
      const c = round(l.from + ((i + 0.5) * (l.to - l.from)) / n, 2);
      out.push(t.dir === "h" ? { x: c, y: round(l.at, 2) } : { x: round(l.at, 2), y: c });
    }
  return out;
}

function evaluate(room: Room, f: Fixture, raw: PlacedFixture[], ws: Workstation[], bs: Blocker[] = []): Layout {
  const t = roomType(room.type);
  const mh = mountHeight(room);
  const hm = Math.max(0.5, mh - t.workplane);
  const area = room.w * room.h;
  const k = (room.w * room.h) / (hm * (room.w + room.h));
  const uf = utilisation(k, f.distribution, t.reflect);
  const mf = maintenance(t.dirty);
  const positions = bs.length ? raw.map((p) => nudge(p, bs, mh, room)) : raw;
  const avg0 = (positions.length * f.lumen * uf * mf) / area;
  const m = f.distribution === "breed" ? 1 : 3;

  // Rekenraster volgens de norm: rand van 0,5 m (of 1/6 van de maat in kleine ruimtes) blijft buiten beschouwing.
  // Punten onder een kast of in een muur tellen niet mee: daar is geen vloer of werkvlak.
  const mx = Math.min(0.5, room.w / 6);
  const my = Math.min(0.5, room.h / 6);
  const sx = Math.min(12, Math.max(3, Math.ceil((room.w - 2 * mx) / 0.5)));
  const sy = Math.min(12, Math.max(3, Math.ceil((room.h - 2 * my) / 0.5)));
  const free: number[] = [];
  const shaded: number[] = [];
  for (let j = 0; j < sy; j++)
    for (let i = 0; i < sx; i++) {
      const px = room.x + mx + ((i + 0.5) * (room.w - 2 * mx)) / sx;
      const py = room.y + my + ((j + 0.5) * (room.h - 2 * my)) / sy;
      if (bs.some((b) => px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1)) continue;
      free.push(direct(positions, mh, t.workplane, px, py, m));
      if (bs.length) shaded.push(direct(positions, mh, t.workplane, px, py, m, bs));
    }
  const mean = free.length ? free.reduce((a, b) => a + b, 0) / free.length : 0;
  const scale = mean > 0 ? avg0 / mean : 0;
  const samples = bs.length ? shaded : free;
  const meanS = samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0;
  // Met objecten: het gemiddelde zakt naar rato van het directe licht dat wordt tegengehouden.
  const avg = bs.length ? meanS * scale : avg0;
  const u0 = meanS > 0 ? Math.min(...samples) / meanS : 0;

  const wsResults = ws.map((w) => {
    const lux = direct(positions, mh, t.workplane, w.x + w.w / 2, w.y + w.h / 2, m, bs) * scale;
    return { id: w.id, label: w.label, lux: Math.round(lux), target: t.task, ok: lux >= t.task * 0.95 };
  });
  return { positions, avg, u0, ws: wsResults };
}

/** Kies het raster: genoeg licht gemiddeld, niet te ver uit elkaar, en voldoende licht op elke werkplek. */
function layoutFor(room: Room, f: Fixture, ws: Workstation[], bs: Blocker[] = []) {
  const t = roomType(room.type);
  const mh = mountHeight(room);
  const hm = Math.max(0.5, mh - t.workplane);
  const k = (room.w * room.h) / (hm * (room.w + room.h));
  const uf = utilisation(k, f.distribution, t.reflect);
  const needed = Math.max(1, Math.ceil((t.lux * room.w * room.h) / (f.lumen * uf * maintenance(t.dirty))));
  const smax = maxSpacingRatio(f.distribution) * hm;

  let nx = Math.max(1, Math.round(Math.sqrt((needed * room.w) / room.h)), Math.ceil(room.w / smax));
  let ny = Math.max(1, Math.ceil(needed / nx), Math.ceil(room.h / smax));
  let res = evaluate(room, f, gridPositions(room, nx, ny), ws, bs);
  // Met muren en kasten mag het raster verder groeien: achter een object is extra licht nodig.
  const cap = (bs.length ? 10 : 6) * needed + 4;
  for (let guard = 0; guard < 60; guard++) {
    const okAvg = res.avg >= t.lux;
    const okU0 = res.u0 >= t.u0 * 0.9 || nx * ny >= 4 * needed;
    const okWs = res.ws.every((w) => w.ok);
    if (okAvg && okU0 && okWs) break;
    if (nx * ny > cap) break;
    if (room.w / nx >= room.h / ny) nx++;
    else ny++;
    res = evaluate(room, f, gridPositions(room, nx, ny), ws, bs);
  }
  return { nx, ny, ...res, needed };
}

/** Zelfde controle, maar met de armaturen op de ingetekende kabelgoten; alleen per goot groeit het aantal. */
function trayLayout(room: Room, f: Fixture, ws: Workstation[], bs: Blocker[], trays: Trays) {
  const t = roomType(room.type);
  const longest = Math.max(...trays.lines.map((l) => l.to - l.from));
  const len = f.kind === "highbay" ? 0.6 : 1.5;
  const maxPer = Math.max(1, Math.floor(longest / len));
  let n = 1;
  let res = evaluate(room, f, trayPositions(trays, n), ws, bs);
  const good = (r: Layout) => r.avg >= t.lux && r.u0 >= t.u0 * 0.9 && r.ws.every((w) => w.ok);
  while (n < maxPer && !good(res)) {
    n++;
    res = evaluate(room, f, trayPositions(trays, n), ws, bs);
  }
  return { ...res, ok: good(res) };
}

/** Wat de installateur wil weten: wat hangt aan de goot, hoeveel kabel, welke schakelaar bedient welke armaturen. */
function installFor(room: Room, objects: PlanObject[], positions: PlacedFixture[], trays: Trays | null, alignedToTray: boolean): RoomInstall | undefined {
  const inRoom = objects.filter((o) => centerIn(room, o));
  const switches = inRoom.filter((o) => o.kind === "schakelaar");
  const sockets = inRoom.filter((o) => o.kind === "stopcontact").length;
  const obstacles = objects.filter((o) => (o.kind === "muur" || o.kind === "obstakel") && overlaps(room, o)).length;
  if (!trays && !switches.length && !sockets && !obstacles) return undefined;

  let onTray = 0;
  let cable: number | null = null;
  if (trays) {
    cable = 0;
    for (const p of positions) {
      let best = Infinity;
      for (const l of trays.lines) {
        const along = trays.dir === "h" ? p.x : p.y;
        const across = trays.dir === "h" ? p.y : p.x;
        const ext = along < l.from ? l.from - along : along > l.to ? along - l.to : 0;
        best = Math.min(best, Math.abs(across - l.at) + ext);
      }
      if (alignedToTray || best <= 0.3) onTray++;
      cable += best;
    }
    cable = Math.round(cable);
  }

  const groups = switches.map((s) => ({ label: s.label, fixtures: 0, x: s.x + s.w / 2, y: s.y + s.h / 2 }));
  if (groups.length)
    for (const p of positions) {
      let bi = 0;
      let bd = Infinity;
      groups.forEach((g, i) => {
        const d = Math.hypot(g.x - p.x, g.y - p.y);
        if (d < bd) {
          bd = d;
          bi = i;
        }
      });
      groups[bi].fixtures++;
    }
  return { onTray, trayCableMeters: cable, switches: groups.map(({ label, fixtures }) => ({ label, fixtures })), sockets, obstacles };
}

/** Armatuursoorten met een verzorgde uitstraling, in volgorde van voorkeur. */
const NICE_KINDS: string[] = ["downlight", "spot", "rail", "paneel"];

/** Onderdeel in de gekozen lichtkleur en, bij rails, de gekozen kleur en spot. */
export function resolvePart(p: FixturePart, kelvin: number, rail?: RailStyle): PartVariant & { qty: number } {
  let v: PartVariant = p.variants?.[String(kelvin)] ?? p;
  const style = rail ?? { color: "wit", spot: "basis" };
  if (p.styleBy === "railColor") v = p.styles?.[style.color] ?? v;
  if (p.styleBy === "railSpot") v = p.styles?.[`${style.spot}-${style.color}`] ?? v;
  return { ...v, qty: p.qty };
}

/** Productfoto van een armatuur; bij rails de foto van de gekozen spot. */
export function fixtureImage(f: Fixture, kelvin = 4000, rail?: RailStyle): string | null {
  const spot = f.parts?.find((p) => p.styleBy === "railSpot");
  return (spot && resolvePart(spot, kelvin, rail).image) || f.image || null;
}

/** Prijs per armatuur (incl. btw); bij een samengesteld armatuur de som van de gekozen onderdelen. */
const unitCost = (f: Fixture, kelvin = 4000, rail?: RailStyle) =>
  f.parts?.length ? f.parts.reduce((s, p) => { const v = resolvePart(p, kelvin, rail); return s + (v.price ?? 0) * v.qty; }, 0) : f.price ?? f.estimatePrice ?? 100;

function retrofitTube(lamp: RetrofitLamp, kelvin: number): Product | null {
  // TL-buizen: dezelfde keuze als de TL-naar-LED-keuzehulp (op 'vervangt … W', niet op de soms foute lengte).
  if (lamp.startsWith("T")) return tubeForRetrofit(lamp, kelvin);
  const group = getGroup(lamp === "PL-C" ? "led-pl-c" : "led-pl-l");
  if (!group) return null;
  const sorted = [...group.products.filter((p) => p.lumen)].sort(
    (a, b) =>
      Number(b.inStock) - Number(a.inStock) ||
      Number(b.kelvin === kelvin) - Number(a.kelvin === kelvin) ||
      Number(/mains|em/i.test(b.driver ?? "")) - Number(/mains|em/i.test(a.driver ?? "")) ||
      (b.lumen ?? 0) - (a.lumen ?? 0),
  );
  return sorted[0] ?? null;
}

export function inside(room: Room, w: Workstation) {
  const cx = w.x + w.w / 2;
  const cy = w.y + w.h / 2;
  return cx >= room.x && cx <= room.x + room.w && cy >= room.y && cy <= room.y + room.h;
}

/** Railverlichting als extra optie in winkels, kantoren, horeca en ontvangstruimtes. */
function railOption(room: Room, ws: Workstation[], bs: Blocker[], kelvin: number, railStyle?: RailStyle): RoomOption | undefined {
  if (!RAIL_OPTION_TYPES.includes(room.type)) return undefined;
  const rail = candidates({ ...room, preference: "rail" }).find((f) => !f.onRequest);
  if (!rail) return undefined;
  const l = layoutFor(room, rail, ws, bs);
  const area = room.w * room.h;
  // Haalt railverlichting de norm met een redelijk aantal rails, dan is het een volwaardig alternatief.
  // Anders (bijvoorbeeld 500 lux op kantoor) tonen we rails als sfeer- en accentverlichting naast het hoofdplan:
  // een rail van 1 meter per circa 12 m², zonder claim op de verlichtingssterkte.
  const full = l.positions.length <= area / 1.5;
  const n = full ? l.positions.length : Math.max(1, Math.round(area / 12));
  const lines: QuoteLine[] = (rail.parts ?? []).map((p) => {
    const v = resolvePart(p, kelvin, railStyle);
    return { sku: v.sku, name: v.name, qty: n * v.qty, unitPrice: v.price, onRequest: false, url: v.url, inStock: v.inStock, image: v.image ?? null };
  });
  const incl = lines.reduce((s, x) => s + (x.unitPrice ?? 0) * x.qty, 0);
  return {
    kind: "rail", role: full ? "alternatief" : "aanvulling", fixtureName: rail.name, count: n,
    achievedLux: full ? Math.round(l.avg) : null, uniformity: full ? round(l.u0, 2) : null,
    watt: round(n * rail.watt), priceExcl: round(incl / 1.21, 2), lines,
  };
}

export function calculate(input: ProjectInput): Plan {
  const { kwhPrice, kelvin, rail: railStyle } = input.settings;
  const oldEff = currentSystem(input.settings.current).eff;
  // Investering (materiaal excl. btw) van alleen de ruimtes waarvoor we een besparing kunnen berekenen.
  let investExcl = 0;
  const rooms: RoomResult[] = [];
  const lines = new Map<string, QuoteLine>();
  const addLine = (key: string, line: QuoteLine) => {
    const cur = lines.get(key);
    if (cur) cur.qty += line.qty;
    else lines.set(key, { ...line });
  };

  const objects = input.objects ?? [];
  for (const room of input.rooms) {
    const t = roomType(room.type);
    const ws = input.workstations.filter((w) => inside(room, w));
    const area = round(room.w * room.h, 1);
    const warnings: string[] = [];

    if (room.mode === "ombouwen" && room.retrofit) {
      const r = room.retrofit;
      const tube = retrofitTube(r.lamp, kelvin);
      const qty = Math.max(0, Math.round(r.count * r.perFixture));
      const watt = (tube?.watt ?? 0) * qty;
      const oldKwh = (RETROFIT_OLD_WATT[r.lamp] * qty * t.hours) / 1000;
      const kwh = (watt * t.hours) / 1000;
      if (!tube) warnings.push(`Geen LED-vervanger gevonden voor ${RETROFIT_LABELS[r.lamp]}; we zoeken er een voor u uit.`);
      if (r.lamp.startsWith("T5") || r.lamp.startsWith("PL")) warnings.push("Controleer het voorschakelapparaat (HF of ombouw naar netspanning); dat bepaalt de juiste LED-uitvoering.");
      if (tube) investExcl += ((tube.price ?? 0) * qty) / 1.21;
      if (tube) addLine(`p-${tube.sku}`, { sku: tube.sku, name: tube.name, qty, unitPrice: tube.price, onRequest: false, url: tube.url, inStock: tube.inStock, image: tube.image });
      rooms.push({
        roomId: room.id, name: room.name, typeLabel: t.label, area, mode: "ombouwen", targetLux: t.lux,
        achievedLux: null, uniformity: null, ugrMax: t.ugr, u0Target: t.u0, raMin: t.ra, ugrOk: null,
        fixture: tube ? { id: tube.sku, name: tube.name, sku: tube.sku, watt: tube.watt ?? 0, lumen: tube.lumen ?? 0, onRequest: false } : null,
        count: qty, positions: [], workstations: [], watt: round(watt), kwhPerYear: round(kwh), costPerYear: round(kwh * kwhPrice),
        oldKwhPerYear: round(oldKwh), conventionalKwhPerYear: round(oldKwh), warnings,
      });
      continue;
    }

    let options = candidates(room);
    if (!options.length && room.preference !== "auto") {
      options = candidates({ ...room, preference: "auto" });
      warnings.push("Het gekozen type armatuur past niet bij deze hoogte of dit plafond; we kozen een alternatief.");
    }
    if (!options.length) {
      warnings.push("Voor deze combinatie van hoogte en plafond hebben we geen standaardarmatuur; we maken een plan op maat.");
      rooms.push({
        roomId: room.id, name: room.name, typeLabel: t.label, area, mode: "nieuw", targetLux: t.lux, achievedLux: null,
        uniformity: null, ugrMax: t.ugr, u0Target: t.u0, raMin: t.ra, ugrOk: null, fixture: null, count: 0, positions: [], workstations: [], watt: 0, kwhPerYear: 0,
        costPerYear: 0, oldKwhPerYear: null, warnings,
      });
      continue;
    }

    // Keuze: eerst wat we zelf leveren (niet "op aanvraag"). Een armatuur op aanvraag adviseren we alleen
    // als de klant dat type zelf kiest, of als geen armatuur uit ons assortiment hier technisch past of de norm haalt.
    // Binnen een groep: de laagste kosten over vijf jaar (aanschaf + stroom). Zonder schaduw (snel); daarna
    // rekenen we het gekozen armatuur door met muren en kasten.
    const meetsNorm = (l: Layout) => l.avg >= t.lux * 0.98 && l.u0 >= t.u0 * 0.9 && l.ws.every((w) => w.ok);
    const scored = options.map((f) => {
      const l = layoutFor(room, f, ws);
      const n = l.positions.length;
      let score = n * unitCost(f, kelvin, railStyle) + ((n * f.watt * t.hours) / 1000) * kwhPrice * 5;
      if (t.ugr <= 19 && !f.ugr19) score *= 1.15;
      // Praktisch: meer dan één armatuur per 1,5 m² is onrustig en duur om te installeren.
      if (n > (room.w * room.h) / 1.5) score *= 1.6;
      // Bij vrijwel gelijke kosten gaat een leverbaar armatuur voor.
      if (!f.onRequest && !f.inStock) score *= 1.08;
      return { f, l, score, ok: meetsNorm(l) };
    });
    const cheapest = (list: typeof scored) => list.reduce<(typeof scored)[number] | null>((b, x) => (!b || x.score < b.score ? x : b), null);
    const own = scored.filter((x) => !x.f.onRequest);
    const best = cheapest(own.filter((x) => x.ok)) ?? cheapest(scored.filter((x) => x.ok)) ?? cheapest(own) ?? cheapest(scored);
    const chosenByCustomer = room.preference !== "auto" && best!.f.kind === room.preference;
    const sourcing: RoomResult["sourcing"] = !best!.f.onRequest ? "assortiment" : chosenByCustomer ? "op-aanvraag-wens" : "op-aanvraag-techniek";
    if (sourcing === "op-aanvraag-wens")
      warnings.push(`U koos ${KIND_LABELS[best!.f.kind]?.toLowerCase() ?? best!.f.kind}. Dit type staat nog niet in onze webshop; we leveren het op aanvraag.`);
    if (sourcing === "op-aanvraag-techniek")
      warnings.push(own.length
        ? "Met armaturen uit ons assortiment halen we hier de norm niet. Daarom adviseren we een armatuur dat we op aanvraag leveren."
        : "Voor deze hoogte, dit plafond of deze omgeving hebben we geen armatuur in ons assortiment. Daarom adviseren we een armatuur dat we op aanvraag leveren.");
    // Een verzorgdere uitvoering voor ruimtes waar mensen verblijven, als het plan nu op een functioneel
    // armatuur (TL-armatuur, lichtlijn) uitkomt en de klant zelf nog geen type koos.
    let upgrade: RoomUpgrade | undefined;
    if (room.preference === "auto" && STAY_TYPES.includes(room.type) && !NICE_KINDS.includes(best!.f.kind)) {
      const nice = scored.filter((x) => NICE_KINDS.includes(x.f.kind) && x.ok && x.l.positions.length <= (room.w * room.h) / 1.2);
      // Alleen uit ons eigen assortiment; hebben we niets fraaiers, dan bieden we niets aan.
      const pick = cheapest(nice.filter((x) => !x.f.onRequest));
      if (pick) {
        const n = pick.l.positions.length;
        const priceExcl = round((n * unitCost(pick.f, kelvin, railStyle)) / 1.21, 2);
        upgrade = {
          preference: pick.f.kind, label: KIND_LABELS[pick.f.kind] ?? pick.f.kind, fixtureName: pick.f.name, image: fixtureImage(pick.f, kelvin, railStyle),
          count: n, achievedLux: Math.round(pick.l.avg), watt: round(n * pick.f.watt), priceExcl, onRequest: pick.f.onRequest,
          extraExcl: round(priceExcl - (best!.l.positions.length * unitCost(best!.f, kelvin, railStyle)) / 1.21, 2),
        };
      }
    }
    const f = best!.f;
    let l: Layout = best!.l;
    const bs = blockersFor(room, objects, t.workplane);
    if (bs.length) {
      l = layoutFor(room, f, ws, bs);
      warnings.push("Muren, kasten en stellingen houden licht tegen; de schaduw daarvan is meegerekend in het aantal armaturen en de gelijkmatigheid.");
      // Alleen een muur die (bijna) van wand tot wand loopt, deelt de ruimte echt in tweeën.
      if (bs.some((b) => b.top >= room.ceilingHeight - 0.05 && (Math.min(b.x1, room.x + room.w) - Math.max(b.x0, room.x) >= 0.9 * room.w || Math.min(b.y1, room.y + room.h) - Math.max(b.y0, room.y) >= 0.9 * room.h)))
        warnings.push("Een muur tot het plafond deelt deze ruimte. Tekent u de delen als aparte ruimtes, dan rekenen we elk deel met zijn eigen maat en gebruik.");
    }
    const trays = ["lichtlijn", "highbay", "waterdicht"].includes(f.kind) ? traysFor(room, objects) : null;
    let aligned = false;
    if (trays) {
      const tl = trayLayout(room, f, ws, bs, trays);
      if (tl.ok && tl.positions.length <= Math.ceil(l.positions.length * 1.3)) {
        l = tl;
        aligned = true;
      } else warnings.push("De armaturen passen niet allemaal aan de ingetekende kabelgoten zonder te weinig of ongelijkmatig licht; een deel hangt los van de goot.");
    } else if (objects.some((o) => o.kind === "kabelgoot" && overlaps(room, o)))
      warnings.push("Kabelgoten zijn ingetekend, maar het gekozen armatuur wordt niet aan een goot gemonteerd.");
    const install = installFor(room, objects, l.positions, trays, aligned);
    const n = l.positions.length;
    if (t.ugr <= 19 && !f.ugr19) warnings.push("Voor beeldschermwerk vraagt de norm armaturen met UGR 19 of lager (weinig verblinding). Het gekozen armatuur heeft geen opgegeven UGR-waarde; een LED-paneel met UGR<19 leveren we op aanvraag.");
    if (l.u0 < t.u0 * 0.9) warnings.push("De lichtverdeling is wat ongelijkmatig; bij de definitieve berekening verfijnen we de plaatsing.");
    if (bs.length && l.avg < t.lux * 0.98) warnings.push("Door schaduw van muren of kasten halen we hier met een regelmatig raster het normniveau niet; de specialist kijkt naar een aangepaste plaatsing.");
    if (l.ws.some((w) => !w.ok)) warnings.push("Niet elke werkplek haalt het aanbevolen niveau; overweeg extra werkplekverlichting.");
    if ((f.kind === "spot" || f.kind === "rail") && kelvin > 3000) warnings.push("De Lighto LED-spots zijn er alleen in warm wit (3000 K); voor een koelere lichtkleur kiezen we een andere spot.");
    if (f.kind !== "spot" && f.kind !== "rail" && f.kelvin && f.kelvin !== kelvin) warnings.push(`Dit armatuur is er alleen in ${f.kelvin} K, terwijl u ${kelvin} K heeft gekozen. Wilt u de gekozen lichtkleur, dan stellen we een alternatief voor in de definitieve offerte.`);
    if (f.kind === "rail") warnings.push("Elke rail van 1 meter heeft in deze berekening een eigen voeding en twee spots. Rails koppelen en spots verschuiven of richten kan bij de definitieve uitwerking.");
    if (f.lumenEstimated) warnings.push("Lichtstroom van dit armatuur is geschat; de definitieve berekening gebruikt de fotometrische gegevens.");
    const watt = n * f.watt;
    const kwh = (watt * t.hours) / 1000;
    // Zelfde lichtstroom met de huidige techniek: zo schatten we wat de oude installatie verbruikt.
    const conv = CONVENTIONAL[f.kind];
    const convKwh = conv ? ((n * f.lumen) / conv.eff) * t.hours / 1000 : null;
    const oldKwh = oldEff ? ((n * f.lumen) / oldEff) * t.hours / 1000 : null;
    if (oldKwh !== null) investExcl += (n * (f.parts?.length ? unitCost(f, kelvin, railStyle) : f.price ?? f.estimatePrice ?? 0)) / 1.21;
    if (f.parts?.length)
      f.parts.forEach((p, i) => {
        const v = resolvePart(p, kelvin, railStyle);
        addLine(`p-${v.sku}`, { sku: v.sku, name: v.name, qty: n * v.qty, unitPrice: v.price, onRequest: false, url: v.url, inStock: v.inStock, image: v.image ?? p.image ?? (i === 0 ? f.image : null) });
      });
    else addLine(`f-${f.id}`, { sku: f.sku, name: f.name, qty: n, unitPrice: f.price, onRequest: f.onRequest, url: f.url, inStock: f.inStock, image: f.image });
    rooms.push({
      roomId: room.id, name: room.name, typeLabel: t.label, area, mode: "nieuw", targetLux: t.lux,
      achievedLux: Math.round(l.avg), uniformity: round(l.u0, 2), ugrMax: t.ugr, u0Target: t.u0, raMin: t.ra,
      ugrOk: t.ugr >= 22 ? true : f.ugr19,
      fixture: { id: f.id, name: f.name, sku: f.sku, watt: f.watt, lumen: f.lumen, onRequest: f.onRequest },
      count: n, positions: l.positions, workstations: l.ws, watt: round(watt), kwhPerYear: round(kwh),
      costPerYear: round(kwh * kwhPrice), oldKwhPerYear: oldKwh === null ? null : round(oldKwh), conventionalKwhPerYear: convKwh === null ? null : round(convKwh), upgrade, warnings, install, sourcing,
      option: f.kind === "rail" || upgrade?.preference === "rail" ? undefined : railOption(room, ws, bs, kelvin, railStyle),
    });
  }

  const all = [...lines.values()];
  const priceIncl = all.reduce((s, l) => s + (l.unitPrice ?? 0) * l.qty, 0);
  const retro = rooms.filter((r) => r.oldKwhPerYear !== null);
  const oldKwh = retro.length ? round(retro.reduce((s, r) => s + (r.oldKwhPerYear ?? 0), 0)) : null;
  const saved = retro.length ? round(retro.reduce((s, r) => s + Math.max(0, (r.oldKwhPerYear ?? 0) - r.kwhPerYear), 0)) : null;
  const saving = saved === null ? null : round(saved * kwhPrice);
  const priceExcl = round(priceIncl / 1.21, 2);
  return {
    version: 1,
    rooms,
    lines: all,
    totals: {
      fixtures: rooms.reduce((s, r) => s + r.count, 0),
      watt: round(rooms.reduce((s, r) => s + r.watt, 0)),
      kwhPerYear: round(rooms.reduce((s, r) => s + r.kwhPerYear, 0)),
      costPerYear: round(rooms.reduce((s, r) => s + r.costPerYear, 0)),
      savingPerYear: saving,
      oldKwhPerYear: oldKwh,
      kwhSavedPerYear: saved,
      conventionalKwhPerYear: round(rooms.reduce((s, r) => s + (r.conventionalKwhPerYear ?? r.kwhPerYear), 0)),
      paybackYears: saving && saving > 0 && investExcl > 0 ? round(investExcl / saving, 1) : null,
      priceIncl: round(priceIncl, 2),
      priceExcl,
      hasOnRequest: all.some((l) => l.onRequest || l.unitPrice === null),
    },
  };
}
