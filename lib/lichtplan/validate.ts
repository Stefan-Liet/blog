// Controle van invoer die van buiten komt (API). Alles wat niet klopt wordt begrensd of weggelaten.
import { ROOM_TYPES } from "./norms";
import type { ObjectKind, PlanObject, ProjectInput, Room, Workstation } from "./types";

const n = (v: unknown, min: number, max: number, def: number) => {
  const x = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : def;
};
const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = <T extends string>(v: unknown, opts: readonly T[], def: T): T => (opts.includes(v as T) ? (v as T) : def);

const CEILINGS = ["systeemplafond", "gips", "beton", "open"] as const;
const PREFS = ["auto", "paneel", "downlight", "spot", "waterdicht", "lichtlijn", "highbay", "rail"] as const;
const LAMPS = ["T8-60", "T8-120", "T8-150", "T5-55", "T5-85", "T5-115", "T5-145", "PL-C", "PL-L"] as const;

export function sanitizeInput(raw: unknown): ProjectInput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const rooms: Room[] = (Array.isArray(r.rooms) ? r.rooms : []).slice(0, 60).map((x: any, i: number) => ({
    id: s(x?.id, 40) || `r${i}`,
    name: s(x?.name, 60) || `Ruimte ${i + 1}`,
    type: oneOf(x?.type, ROOM_TYPES.map((t) => t.key), "kantoor"),
    x: n(x?.x, -1000, 1000, 0),
    y: n(x?.y, -1000, 1000, 0),
    w: n(x?.w, 0.5, 400, 4),
    h: n(x?.h, 0.5, 400, 4),
    ceilingHeight: n(x?.ceilingHeight, 2, 30, 2.7),
    ceilingType: oneOf(x?.ceilingType, CEILINGS, "beton"),
    environment: oneOf(x?.environment, ["normaal", "vochtig"] as const, "normaal"),
    preference: oneOf(x?.preference, PREFS, "auto"),
    mode: oneOf(x?.mode, ["nieuw", "ombouwen"] as const, "nieuw"),
    retrofit:
      x?.mode === "ombouwen"
        ? { count: Math.round(n(x?.retrofit?.count, 0, 5000, 0)), lamp: oneOf(x?.retrofit?.lamp, LAMPS, "T8-120"), perFixture: Math.round(n(x?.retrofit?.perFixture, 1, 4, 1)) }
        : undefined,
  }));
  if (!rooms.length) return null;
  const workstations: Workstation[] = (Array.isArray(r.workstations) ? r.workstations : []).slice(0, 400).map((x: any, i: number) => ({
    id: s(x?.id, 40) || `w${i}`,
    label: s(x?.label, 40) || `Werkplek ${i + 1}`,
    x: n(x?.x, -1000, 1000, 0),
    y: n(x?.y, -1000, 1000, 0),
    w: n(x?.w, 0.2, 20, 1.6),
    h: n(x?.h, 0.2, 20, 0.8),
  }));
  const KINDS: readonly ObjectKind[] = ["muur", "obstakel", "kabelgoot", "stopcontact", "schakelaar"];
  const objects: PlanObject[] = (Array.isArray(r.objects) ? r.objects : [])
    .filter((x: any) => KINDS.includes(x?.kind))
    .slice(0, 600)
    .map((x: any, i: number) => ({
      id: s(x?.id, 40) || `o${i}`,
      kind: x.kind as ObjectKind,
      label: s(x?.label, 40) || OBJECT_DEFAULT_LABEL[x.kind as ObjectKind],
      x: n(x?.x, -1000, 1000, 0),
      y: n(x?.y, -1000, 1000, 0),
      w: n(x?.w, 0.05, 400, 0.2),
      h: n(x?.h, 0.05, 400, 0.2),
      height: x?.height == null || x?.height === "" ? undefined : n(x.height, 0.1, 30, 2),
    }));
  const bg = r.background;
  return {
    version: 1,
    canvas: { width: n(r.canvas?.width, 2, 1000, 30), height: n(r.canvas?.height, 2, 1000, 20) },
    background:
      bg && typeof bg === "object"
        ? { widthPx: n(bg.widthPx, 1, 20000, 1), heightPx: n(bg.heightPx, 1, 20000, 1), pxPerM: n(bg.pxPerM, 0.01, 10000, 10) }
        : null,
    settings: {
      kwhPrice: n(r.settings?.kwhPrice, 0, 2, 0.25),
      kelvin: ([3000, 4000, 5000, 6500] as const).find((k) => k === Number(r.settings?.kelvin)) ?? 4000,
      current: (["onbekend", "tl-t8", "tl-t5", "hpi", "halogeen", "led-oud"] as const).find((c) => c === r.settings?.current) ?? "onbekend",
      rail: {
        color: (["wit", "zwart"] as const).find((c) => c === r.settings?.rail?.color) ?? "wit",
        spot: (["basis", "d56", "d44", "d40"] as const).find((c) => c === r.settings?.rail?.spot) ?? "basis",
      },
    },
    rooms,
    workstations,
    objects,
  };
}

export const OBJECT_DEFAULT_LABEL: Record<ObjectKind, string> = {
  muur: "Muur",
  obstakel: "Kast of stelling",
  kabelgoot: "Kabelgoot",
  stopcontact: "Stopcontact",
  schakelaar: "Schakelaar",
};

export type Lead = {
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
  marketing: boolean;
};

export function sanitizeLead(raw: unknown): Lead | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const email = s(r.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  const name = s(r.name, 100);
  const company = s(r.company, 120);
  if (!name || !company) return null;
  if (r.privacy !== true) return null;
  return { name, company, email, phone: s(r.phone, 40), notes: s(r.notes, 2000), marketing: r.marketing === true };
}
