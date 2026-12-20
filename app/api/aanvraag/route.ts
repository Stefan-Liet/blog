import { NextResponse } from "next/server";
import { pushLeadToCrm } from "@/lib/crm";
import { mailConfigured, sendAanvraagMails } from "@/lib/lichtplan/mail";
import { saveAanvraag, storeConfigured } from "@/lib/lichtplan/store";
import { sanitizeLead } from "@/lib/lichtplan/validate";
import { SECTORS, sectorLabel } from "@/lib/sectors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Aanvraag 'lichtplan op maat' voor toepassingen die de lichtplan-tool niet doorrekent (buiten, sport, stal). */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ongeldige aanvraag." }, { status: 400 });
  }
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const sector = SECTORS.find((s) => s.slug === body.topic && s.custom);
  if (!sector?.custom) return NextResponse.json({ ok: false, error: "Onbekend onderwerp." }, { status: 400 });

  const details = sector.custom.fields
    .map((f) => [f.label, str((body.details as Record<string, unknown> | undefined)?.[f.name], 300)] as const)
    .filter(([, v]) => v)
    .map(([l, v]) => `${l}: ${v}`);
  const raw = (body.lead ?? {}) as Record<string, unknown>;
  const lead = sanitizeLead({ ...raw, notes: [...details, str(raw.notes, 1500)].filter(Boolean).join("\n") });
  if (!lead) return NextResponse.json({ ok: false, error: "Vul uw naam, bedrijfsnaam en een geldig e-mailadres in en ga akkoord met de privacyverklaring." }, { status: 400 });

  let stored = false;
  let id: string | null = null;
  if (storeConfigured()) {
    try {
      ({ id } = await saveAanvraag({ lead, topic: sector.slug, source: req.headers.get("referer") ?? "" }));
      stored = true;
    } catch (e) {
      console.error("aanvraag opslaan mislukt", e);
      if (String(e).includes("rate limit"))
        return NextResponse.json({ ok: false, error: "Te veel aanvragen. Probeer het over een uur opnieuw of mail ons." }, { status: 429 });
    }
  } else {
    console.warn("aanvraag: Supabase niet geconfigureerd, lead niet opgeslagen", lead.email);
  }

  let mailed = false;
  if (mailConfigured()) {
    try {
      await sendAanvraagMails(lead, sectorLabel(sector));
      mailed = true;
    } catch (e) {
      console.error("aanvraag-mail mislukt", e);
    }
  }
  await pushLeadToCrm({
    type: "aanvraag",
    externalId: id,
    lead,
    title: `Lichtplan op maat (${sectorLabel(sector)}) ${lead.company}`,
    summary: [`Aanvraag lichtplan op maat via lampenwijzer.nl: ${sectorLabel(sector)}.`, lead.phone ? `Telefoon: ${lead.phone}` : "", lead.notes].filter(Boolean).join("\n"),
  });
  return NextResponse.json({ ok: true, stored, mailed });
}
