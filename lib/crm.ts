import { randomUUID } from "node:crypto";
import type { Lead } from "@/lib/lichtplan/validate";

/**
 * Stuurt een lead door naar het CRM van Lampgoedkoop Pro (Edge Function lead-intake).
 * Het CRM maakt er een offerte in fase 'Aangevraagd' van, koppelt het bedrijf op het e-maildomein
 * en zet een taak 'Lead bekijken' in de takenlijst (/acties).
 * Een fout hier mag de bezoeker nooit raken: de lead staat dan nog in Supabase en in de salesmail.
 */
export type CrmLead = {
  type: "lichtplan" | "aanvraag" | "whitepaper";
  externalId: string | null;
  lead: Lead;
  title: string;
  summary: string;
  valueExVat?: number | null;
  url?: string | null;
};

/**
 * Het CRM accepteert in een telefoonnummer alleen cijfers, spaties en + ( ) - . /
 * Bezoekers typen soms "tel: 06-12345678", "+31 (0)6 1234 5678 (mobiel)" of letters erbij.
 * We houden alleen de toegestane tekens over; blijft er geen bruikbaar nummer over, dan sturen we null
 * (de lead komt dan nog steeds door, en het oorspronkelijke nummer staat in de samenvatting).
 */
export function cleanPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const s = raw.replace(/[^0-9+()\-./ ]+/g, " ").replace(/\(\s*\)/g, " ").replace(/\s+/g, " ").trim().slice(0, 40).trim();
  return (s.match(/\d/g)?.length ?? 0) >= 6 ? s : null;
}

const URL_ = process.env.CRM_LEAD_URL;
const SECRET = process.env.CRM_LEAD_SECRET;

export const crmConfigured = () => Boolean(URL_ && SECRET);

export async function pushLeadToCrm(l: CrmLead): Promise<boolean> {
  if (!URL_ || !SECRET) return false;
  const body = {
    source: "lampenwijzer",
    type: l.type,
    external_id: (l.externalId ?? randomUUID()).slice(0, 100),
    created_at: new Date().toISOString(),
    contact: {
      name: l.lead.name.slice(0, 200),
      company: l.lead.company.slice(0, 200),
      email: l.lead.email.slice(0, 320),
      phone: cleanPhone(l.lead.phone),
    },
    // lampenwijzer.nl richt zich (nog) alleen op Nederland; België volgt met een eigen site of landkeuze.
    country: "NL",
    title: l.title.slice(0, 200),
    // Wijkt het opgeschoonde nummer af, dan zet het oorspronkelijke nummer bovenaan de samenvatting.
    summary: (l.lead.phone && cleanPhone(l.lead.phone) !== l.lead.phone.trim() ? `Telefoon zoals opgegeven: ${l.lead.phone.slice(0, 60)}\n` : "").concat(l.summary).slice(0, 2000),
    value_ex_vat: l.valueExVat != null && Number.isFinite(l.valueExVat) && l.valueExVat >= 0 ? Math.round(l.valueExVat * 100) / 100 : null,
    currency: "EUR",
    url: l.url && l.url.startsWith("https://") ? l.url : null,
    marketing: l.lead.marketing,
  };
  try {
    const res = await fetch(URL_, {
      method: "POST",
      headers: { "content-type": "application/json", "x-lead-secret": SECRET },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("CRM lead-intake", res.status, (await res.text().catch(() => "")).slice(0, 200));
      return false;
    }
    return true;
  } catch (e) {
    console.error("CRM lead-intake mislukt", e);
    return false;
  }
}
