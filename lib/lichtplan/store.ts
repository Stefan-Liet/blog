// Opslag in Supabase via de REST-API, met alleen de publishable (anon) key.
// De tabellen zijn afgeschermd met RLS; schrijven en lezen gaat uitsluitend via de functies
// submit_lichtplan en get_lichtplan (zie supabase/migrations). Zo staat er geen geheime sleutel op Vercel.
import type { Plan, ProjectInput } from "./types";
import type { Lead } from "./validate";
import type { Klik, Meting } from "@/lib/meting";

const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;

export const storeConfigured = () => Boolean(URL_ && KEY);

const headers = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}` });

async function rpc<T>(fn: string, body: unknown): Promise<T> {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${fn}: ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

export async function uploadFloorplan(bytes: Uint8Array, contentType: string): Promise<string> {
  const ext = contentType === "image/png" ? "png" : "jpg";
  const path = `${crypto.randomUUID()}/plattegrond.${ext}`;
  const res = await fetch(`${URL_}/storage/v1/object/plattegronden/${path}`, {
    method: "POST",
    headers: { ...headers(), "Content-Type": contentType, "x-upsert": "false" },
    body: bytes as BodyInit,
  });
  if (!res.ok) throw new Error(`upload: ${res.status} ${await res.text()}`);
  return path;
}

export async function saveSubmission(args: { lead: Lead; input: ProjectInput; plan: Plan; floorplanPath: string | null; source: string }) {
  return rpc<{ id: string; token: string }>("submit_lichtplan", {
    p_lead: args.lead,
    p_input: args.input,
    p_plan: args.plan,
    p_floorplan_path: args.floorplanPath,
    p_source: args.source.slice(0, 300),
  });
}

export type StoredPlan = {
  id: string;
  created_at: string;
  status: string;
  company: string;
  name: string;
  input: ProjectInput;
  plan: Plan;
};

export async function loadPlan(id: string, token: string): Promise<StoredPlan | null> {
  if (!storeConfigured() || !/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f]{20,80}$/i.test(token)) return null;
  try {
    return await rpc<StoredPlan | null>("get_lichtplan", { p_id: id, p_token: token });
  } catch {
    return null;
  }
}

export async function saveDownload(args: { lead: Lead; document: string; role: string; locations: string; source: string }) {
  return rpc<{ id: string }>("submit_download", {
    p_lead: args.lead,
    p_document: args.document,
    p_meta: { role: args.role, locations: args.locations },
    p_source: args.source.slice(0, 300),
  });
}

export async function saveAanvraag(args: { lead: Lead; topic: string; source: string }) {
  return rpc<{ id: string }>("submit_aanvraag", { p_lead: args.lead, p_topic: args.topic, p_source: args.source.slice(0, 300) });
}

export async function saveMeting(m: Meting) {
  return rpc<{ ok: true }>("submit_meting", { p_pad: m.pad, p_bezoek: m.bezoek, p_scroll: m.scroll, p_kliks: m.kliks });
}

export type PaginaCijfers = { pad: string; bezoeken: number; s25: number; s50: number; s75: number; s100: number; kliks: number };
export type Statistieken = { sinds: string | null; paginas: PaginaCijfers[]; kliks: (Klik & { aantal: number })[] };

/** Geeft null als de inlog niet (meer) geldig is; gooit een fout als de database niet bereikbaar is. */
export async function loadStatistieken(token: string, dagen: number, pad: string | null): Promise<Statistieken | null> {
  return rpc<Statistieken | null>("get_statistieken", { p_token: token, p_dagen: dagen, p_pad: pad });
}

export const statistiekInloggen = (wachtwoord: string) => rpc<{ status: string; token?: string }>("statistiek_inloggen", { p_wachtwoord: wachtwoord });
export const statistiekUitloggen = (token: string) => rpc<{ status: string }>("statistiek_uitloggen", { p_token: token });
export const statistiekWachtwoord = (token: string, huidig: string, nieuw: string) =>
  rpc<{ status: string }>("statistiek_wachtwoord", { p_token: token, p_huidig: huidig, p_nieuw: nieuw });
