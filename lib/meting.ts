// Gedeeld door de meting in de browser (components/Meting.tsx) en de ontvanger (app/api/meting/route.ts).

export type Klik = { plek: string; label: string; doel: string };
export type Meting = { pad: string; bezoek: boolean; scroll: number[]; kliks: Klik[] };

export const SCROLL_STAPPEN = [25, 50, 75, 100];
export const MAX_KLIKS = 50;

/** Het adres zonder zoekopdracht of anker. Een bewaard lichtplan heeft een persoonlijk adres; daarvan blijft alleen de soort pagina over. */
export function schoonPad(pathname: string): string {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return p.startsWith("/lichtplan/plan/") ? "/lichtplan/plan/" : p;
}

const tekst = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\s]+/g, " ").trim().slice(0, max) : "");

/** Alles wat uit de browser komt opnieuw controleren; geeft null als er niets bruikbaars in zit. */
export function sanitizeMeting(raw: unknown): Meting | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.pad !== "string" || r.pad.length > 120) return null;
  const pad = schoonPad(r.pad);
  if (!/^\/([a-z0-9-]+\/)*$/.test(pad)) return null;
  const kliks = (Array.isArray(r.kliks) ? r.kliks : []).slice(0, MAX_KLIKS).flatMap((k) => {
    if (!k || typeof k !== "object") return [];
    const { plek, label, doel } = k as Record<string, unknown>;
    const klik = { plek: tekst(plek, 40), label: tekst(label, 80), doel: tekst(doel, 200) };
    return klik.label || klik.doel ? [klik] : [];
  });
  const scroll = Array.isArray(r.scroll) ? SCROLL_STAPPEN.filter((s) => (r.scroll as unknown[]).includes(s)) : [];
  return { pad, bezoek: r.bezoek === true, scroll, kliks };
}
