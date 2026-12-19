// Rekenmodule: maakt van een ingetekende plattegrond een indicatief lichtplan.
// Methode: lumenmethode voor het aantal armaturen, een regelmatig raster voor de plaatsing en een
// punt-voor-punt controle (direct licht, geschaald op het gemiddelde) voor gelijkmatigheid en werkplekken.
// Indicatief: een medewerker controleert elk plan voordat de definitieve offerte uitgaat.
import fixturesData from "@/content/fixtures.json";
import { getGroup, type Product } from "@/lib/products";
import {
  CEILING_MOUNTS,
  RETROFIT_LABELS,
  RETROFIT_OLD_WATT,
  currentSystem,
  maintenance,
  maxSpacingRatio,
  roomType,
  utilisation,
} from "./norms";
import type { Fixture, Plan, PlacedFixture, ProjectInput, QuoteLine, Room, RoomResult, Workstation, WorkstationResult } from "./types";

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

/** Direct licht in een punt, als relatieve maat (lambertiaans of smaller bundelend). */
function direct(positions: PlacedFixture[], mh: number, wp: number, px: number, py: number, m: number) {
  const h = Math.max(0.3, mh - wp);
  let e = 0;
  for (const f of positions) {
    const d2 = (f.x - px) ** 2 + (f.y - py) ** 2 + h * h;
    const cos = h / Math.sqrt(d2);
    e += Math.pow(cos, m + 1) / d2;
  }
  return e;
}

function gridPositions(room: Room, nx: number, ny: number): PlacedFixture[] {
  const out: PlacedFixture[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) out.push({ x: round(room.x + ((i + 0.5) * room.w) / nx, 2), y: round(room.y + ((j + 0.5) * room.h) / ny, 2) });
  return out;
}

function evaluate(room: Room, f: Fixture, nx: number, ny: number, ws: Workstation[]): Layout {
  const t = roomType(room.type);
  const mh = mountHeight(room);
  const hm = Math.max(0.5, mh - t.workplane);
  const area = room.w * room.h;
  const k = (room.w * room.h) / (hm * (room.w + room.h));
  const uf = utilisation(k, f.distribution, t.reflect);
  const mf = maintenance(t.dirty);
  const positions = gridPositions(room, nx, ny);
  const avg = (positions.length * f.lumen * uf * mf) / area;
  const m = f.distribution === "breed" ? 1 : 3;

  // Rekenraster volgens de norm: rand van 0,5 m (of 1/6 van de maat in kleine ruimtes) blijft buiten beschouwing.
  const mx = Math.min(0.5, room.w / 6);
  const my = Math.min(0.5, room.h / 6);
  const sx = Math.min(12, Math.max(3, Math.ceil((room.w - 2 * mx) / 0.5)));
  const sy = Math.min(12, Math.max(3, Math.ceil((room.h - 2 * my) / 0.5)));
  const samples: number[] = [];
  for (let j = 0; j < sy; j++)
    for (let i = 0; i < sx; i++) {
      const px = room.x + mx + ((i + 0.5) * (room.w - 2 * mx)) / sx;
      const py = room.y + my + ((j + 0.5) * (room.h - 2 * my)) / sy;
      samples.push(direct(positions, mh, t.workplane, px, py, m));
    }
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const u0 = mean > 0 ? Math.min(...samples) / mean : 0;
  const scale = mean > 0 ? avg / mean : 0;

  const wsResults = ws.map((w) => {
    const lux = direct(positions, mh, t.workplane, w.x + w.w / 2, w.y + w.h / 2, m) * scale;
    return { id: w.id, label: w.label, lux: Math.round(lux), target: t.task, ok: lux >= t.task * 0.95 };
  });
  return { positions, avg, u0, ws: wsResults };
}

/** Kies het raster: genoeg licht gemiddeld, niet te ver uit elkaar, en voldoende licht op elke werkplek. */
function layoutFor(room: Room, f: Fixture, ws: Workstation[]) {
  const t = roomType(room.type);
  const mh = mountHeight(room);
  const hm = Math.max(0.5, mh - t.workplane);
  const k = (room.w * room.h) / (hm * (room.w + room.h));
  const uf = utilisation(k, f.distribution, t.reflect);
  const needed = Math.max(1, Math.ceil((t.lux * room.w * room.h) / (f.lumen * uf * maintenance(t.dirty))));
  const smax = maxSpacingRatio(f.distribution) * hm;

  let nx = Math.max(1, Math.round(Math.sqrt((needed * room.w) / room.h)), Math.ceil(room.w / smax));
  let ny = Math.max(1, Math.ceil(needed / nx), Math.ceil(room.h / smax));
  let res = evaluate(room, f, nx, ny, ws);
  for (let guard = 0; guard < 40; guard++) {
    const okAvg = res.avg >= t.lux;
    const okU0 = res.u0 >= t.u0 * 0.9 || nx * ny >= 4 * needed;
    const okWs = res.ws.every((w) => w.ok);
    if (okAvg && okU0 && okWs) break;
    if (nx * ny > 6 * needed + 4) break;
    if (room.w / nx >= room.h / ny) nx++;
    else ny++;
    res = evaluate(room, f, nx, ny, ws);
  }
  return { nx, ny, ...res };
}

const unitCost = (f: Fixture) => f.price ?? f.estimatePrice ?? 100;

function retrofitTube(lamp: string, kelvin: number): Product | null {
  const [family, len] = lamp.split("-");
  const group = getGroup(family === "T8" ? "led-tl-t8" : family === "T5" ? "led-tl-t5" : family === "PL" && len === "C" ? "led-pl-c" : "led-pl-l");
  if (!group) return null;
  const wanted = Number(len);
  const pool = group.products.filter((p) => p.lumen && (!Number.isFinite(wanted) || (p.length && Math.abs(p.length - wanted) <= 4)));
  const sorted = [...(pool.length ? pool : group.products)].sort(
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

export function calculate(input: ProjectInput): Plan {
  const { kwhPrice, kelvin } = input.settings;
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
      if (tube) addLine(`p-${tube.sku}`, { sku: tube.sku, name: tube.name, qty, unitPrice: tube.price, onRequest: false, url: tube.url });
      rooms.push({
        roomId: room.id, name: room.name, typeLabel: t.label, area, mode: "ombouwen", targetLux: t.lux,
        achievedLux: null, uniformity: null, ugrMax: t.ugr, u0Target: t.u0, raMin: t.ra, ugrOk: null,
        fixture: tube ? { id: tube.sku, name: tube.name, sku: tube.sku, watt: tube.watt ?? 0, lumen: tube.lumen ?? 0, onRequest: false } : null,
        count: qty, positions: [], workstations: [], watt: round(watt), kwhPerYear: round(kwh), costPerYear: round(kwh * kwhPrice),
        oldKwhPerYear: round(oldKwh), warnings,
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

    // Kies het armatuur met de laagste kosten over vijf jaar (aanschaf + stroom), met een toeslag
    // als het verblindingsniveau niet past bij de ruimte (UGR 19 voor beeldschermwerk).
    let best: { f: Fixture; l: ReturnType<typeof layoutFor>; score: number } | null = null;
    for (const f of options) {
      const l = layoutFor(room, f, ws);
      const n = l.positions.length;
      let score = n * unitCost(f) + ((n * f.watt * t.hours) / 1000) * kwhPrice * 5;
      if (t.ugr <= 19 && !f.ugr19) score *= 1.35;
      if (f.onRequest) score *= 1.05;
      if (!best || score < best.score) best = { f, l, score };
    }
    const { f, l } = best!;
    const n = l.positions.length;
    if (t.ugr <= 19 && !f.ugr19) warnings.push("Voor beeldschermwerk adviseren we armaturen met UGR<19 (weinig verblinding).");
    if (l.u0 < t.u0 * 0.9) warnings.push("De lichtverdeling is wat ongelijkmatig; bij de definitieve berekening verfijnen we de plaatsing.");
    if (l.ws.some((w) => !w.ok)) warnings.push("Niet elke werkplek haalt het aanbevolen niveau; overweeg extra werkplekverlichting.");
    if (f.lumenEstimated) warnings.push("Lichtstroom van dit armatuur is geschat; de definitieve berekening gebruikt de fotometrische gegevens.");
    const watt = n * f.watt;
    const kwh = (watt * t.hours) / 1000;
    // Zelfde lichtstroom met de huidige techniek: zo schatten we wat de oude installatie verbruikt.
    const oldKwh = oldEff ? ((n * f.lumen) / oldEff) * t.hours / 1000 : null;
    if (oldKwh !== null) investExcl += (n * (f.price ?? f.estimatePrice ?? 0)) / 1.21;
    addLine(`f-${f.id}`, { sku: f.sku, name: f.name, qty: n, unitPrice: f.price, onRequest: f.onRequest, url: f.url });
    rooms.push({
      roomId: room.id, name: room.name, typeLabel: t.label, area, mode: "nieuw", targetLux: t.lux,
      achievedLux: Math.round(l.avg), uniformity: round(l.u0, 2), ugrMax: t.ugr, u0Target: t.u0, raMin: t.ra,
      ugrOk: t.ugr >= 22 ? true : f.ugr19,
      fixture: { id: f.id, name: f.name, sku: f.sku, watt: f.watt, lumen: f.lumen, onRequest: f.onRequest },
      count: n, positions: l.positions, workstations: l.ws, watt: round(watt), kwhPerYear: round(kwh),
      costPerYear: round(kwh * kwhPrice), oldKwhPerYear: oldKwh === null ? null : round(oldKwh), warnings,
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
      paybackYears: saving && saving > 0 && investExcl > 0 ? round(investExcl / saving, 1) : null,
      priceIncl: round(priceIncl, 2),
      priceExcl,
      hasOnRequest: all.some((l) => l.onRequest || l.unitPrice === null),
    },
  };
}
