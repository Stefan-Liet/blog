// Rekenregels voor de rekenhulpen 'lumen naar watt' en 'lux berekenen'.
import { maintenance, roomType, utilisation } from "@/lib/lichtplan/norms";

/** Lichtstroom die volgens EU-verordening 244/2009 gelijkstaat aan een gloeilamp van dat vermogen. */
export const BULB: [lumen: number, watt: number][] = [[136, 15], [249, 25], [470, 40], [806, 60], [1055, 75], [1521, 100], [2452, 150], [3452, 200]];

export type LampKind = { key: string; label: string; lmw: number | null };
/** Typische lumen per watt van de lamp zelf. De gloeilamp volgt de EU-tabel (null). */
export const LAMPS: LampKind[] = [
  { key: "led", label: "LED-lamp of LED-spot", lmw: 90 },
  { key: "ledtl", label: "LED TL-buis, hoog rendement", lmw: 160 },
  { key: "highbay", label: "LED high bay", lmw: 150 },
  { key: "tl", label: "TL-buis T8", lmw: 93 },
  { key: "spaar", label: "Spaarlamp", lmw: 60 },
  { key: "halogeen", label: "Halogeenlamp", lmw: 15 },
  { key: "gloei", label: "Gloeilamp", lmw: null },
];

/** Lineair tussen de punten van de EU-tabel, daarbuiten naar rato van het uiterste punt. */
function interpolate(x: number, from: 0 | 1): number {
  const to = from ? 0 : 1;
  const first = BULB[0];
  const last = BULB[BULB.length - 1];
  if (x <= first[from]) return (x / first[from]) * first[to];
  if (x >= last[from]) return (x / last[from]) * last[to];
  const i = BULB.findIndex((p) => p[from] >= x);
  const [a, b] = [BULB[i - 1], BULB[i]];
  return a[to] + ((x - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
}

export const lumenToWatt = (lumen: number, l: LampKind) => (l.lmw ? lumen / l.lmw : interpolate(lumen, 0));
export const wattToLumen = (watt: number, l: LampKind) => (l.lmw ? watt * l.lmw : interpolate(watt, 1));

export type LuxInput = { type: string; length: number; width: number; height: number; lumen: number };

/** Lumenmethode, met dezelfde benuttings- en onderhoudsfactoren als het lichtplan. Vanaf 6 m rekenen we met smalle bundels. */
export function luxCalc({ type, length, width, height, lumen }: LuxInput) {
  const t = roomType(type);
  const area = length * width;
  const hm = Math.max(0.5, height - t.workplane);
  const k = area > 0 ? area / (hm * (length + width)) : 0;
  const uf = area > 0 ? utilisation(k, height >= 6 ? "smal" : "breed", t.reflect) : 0;
  const mf = maintenance(t.dirty);
  const needed = area > 0 ? (t.lux * area) / (uf * mf) : 0;
  const count = lumen > 0 && needed > 0 ? Math.ceil(needed / lumen) : 0;
  return { target: t.lux, area, uf, mf, needed, count, lux: area > 0 ? (count * lumen * uf * mf) / area : 0 };
}
