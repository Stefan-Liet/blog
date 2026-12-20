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
      phone: l.lead.phone ? l.lead.phone.slice(0, 40) : null,
    },
    // lampenwijzer.nl richt zich (nog) alleen op Nederland; België volgt met een eigen site of landkeuze.
    country: "NL",
    title: l.title.slice(0, 200),
    summary: l.summary.slice(0, 2000),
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
