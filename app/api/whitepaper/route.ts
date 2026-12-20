import { NextResponse } from "next/server";
import { pushLeadToCrm } from "@/lib/crm";
import { mailConfigured, sendDownloadMails } from "@/lib/lichtplan/mail";
import { saveDownload, storeConfigured } from "@/lib/lichtplan/store";
import { sanitizeLead } from "@/lib/lichtplan/validate";
import { site } from "@/lib/site";
import { WHITEPAPER } from "@/lib/whitepapers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ongeldige aanvraag." }, { status: 400 });
  }
  const url = `${site.url}${WHITEPAPER.file}`;
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true, url });

  const lead = sanitizeLead(body.lead);
  if (!lead)
    return NextResponse.json(
      { ok: false, error: "Vul uw naam, bedrijfsnaam en een geldig e-mailadres in en ga akkoord met de privacyverklaring." },
      { status: 400 },
    );
  const role = str(body.role, 60);
  const locations = str(body.locations, 5).replace(/\D/g, "");

  let id: string | null = null;
  if (storeConfigured()) {
    try {
      ({ id } = await saveDownload({ lead, document: WHITEPAPER.slug, role, locations, source: req.headers.get("referer") ?? "" }));
    } catch (e) {
      console.error("download opslaan mislukt", e);
      if (String(e).includes("rate limit"))
        return NextResponse.json({ ok: false, error: "Te veel aanvragen. Probeer het over een uur opnieuw." }, { status: 429 });
    }
  } else {
    console.warn("whitepaper: Supabase niet geconfigureerd, lead niet opgeslagen", lead.email);
  }

  if (mailConfigured()) {
    try {
      await sendDownloadMails(lead, { title: WHITEPAPER.title, url }, { role, locations });
    } catch (e) {
      console.error("download-mail mislukt", e);
    }
  }
  await pushLeadToCrm({
    type: "whitepaper",
    externalId: id,
    lead,
    title: `Whitepaper-download ${lead.company}`,
    summary: [
      `Download whitepaper "${WHITEPAPER.title}" via lampenwijzer.nl.`,
      role ? `Functie: ${role}` : "",
      locations ? `Aantal locaties: ${locations}` : "",
      lead.phone ? `Telefoon: ${lead.phone}` : "",
    ].filter(Boolean).join("\n"),
  });
  return NextResponse.json({ ok: true, url });
}
