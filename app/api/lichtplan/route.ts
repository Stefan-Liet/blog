import { NextResponse } from "next/server";
import { pushLeadToCrm } from "@/lib/crm";
import { calculate } from "@/lib/lichtplan/calc";
import { mailConfigured, sendCustomerMail, sendSalesMail } from "@/lib/lichtplan/mail";
import { saveSubmission, storeConfigured, uploadFloorplan } from "@/lib/lichtplan/store";
import { sanitizeInput, sanitizeLead } from "@/lib/lichtplan/validate";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_IMAGE = 3_500_000;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ongeldige aanvraag." }, { status: 400 });
  }

  // Honeypot: echte bezoekers zien dit veld niet.
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true, id: null });

  const lead = sanitizeLead(body.lead);
  if (!lead) return NextResponse.json({ ok: false, error: "Vul uw naam, bedrijfsnaam en een geldig e-mailadres in en ga akkoord met de privacyverklaring." }, { status: 400 });
  const input = sanitizeInput(body.input);
  if (!input) return NextResponse.json({ ok: false, error: "Teken minimaal één ruimte in." }, { status: 400 });

  // De server rekent zelf opnieuw: wat opgeslagen en gemaild wordt, komt nooit rechtstreeks uit de browser.
  const plan = calculate(input);

  let image: { bytes: Uint8Array; type: string } | null = null;
  const m = typeof body.floorplan === "string" ? body.floorplan.match(/^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/) : null;
  if (m) {
    const bytes = Buffer.from(m[2], "base64");
    if (bytes.length <= MAX_IMAGE) image = { bytes: new Uint8Array(bytes), type: m[1] };
  }

  let id: string | null = null;
  let token: string | null = null;
  let stored = false;
  if (storeConfigured()) {
    try {
      const floorplanPath = image ? await uploadFloorplan(image.bytes, image.type).catch((e) => (console.error(e), null)) : null;
      const saved = await saveSubmission({ lead, input, plan, floorplanPath, source: req.headers.get("referer") ?? "" });
      id = saved.id;
      token = saved.token;
      stored = true;
    } catch (e) {
      console.error("lichtplan opslaan mislukt", e);
      if (String(e).includes("rate limit"))
        return NextResponse.json({ ok: false, error: "U heeft al veel plannen verstuurd. Probeer het over een uur opnieuw of mail ons." }, { status: 429 });
    }
  } else {
    console.warn("lichtplan: SUPABASE_URL/SUPABASE_ANON_KEY ontbreken, lead niet opgeslagen", lead.email);
  }

  const planUrl = id && token ? `${site.url}/lichtplan/plan/${id}/?t=${token}` : null;
  let mailed = false;
  if (mailConfigured()) {
    const attachment = image ? { filename: `plattegrond-${lead.company.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${image.type === "image/png" ? "png" : "jpg"}`, content: Buffer.from(image.bytes).toString("base64") } : null;
    const results = await Promise.allSettled([sendCustomerMail(lead, plan, planUrl), sendSalesMail(lead, plan, planUrl, attachment)]);
    results.forEach((r) => r.status === "rejected" && console.error("lichtplan mail mislukt", r.reason));
    mailed = results[0].status === "fulfilled";
  }

  const rooms = plan.rooms.length;
  const onRequest = plan.lines.filter((l) => l.onRequest).length;
  await pushLeadToCrm({
    type: "lichtplan",
    externalId: id,
    lead,
    title: `Lichtplan ${lead.company}`,
    summary: [
      `Lichtplan via lampenwijzer.nl: ${rooms} ${rooms === 1 ? "ruimte" : "ruimtes"}, ${plan.totals.fixtures} armaturen, ${plan.totals.watt} W.`,
      onRequest ? `${onRequest} offerteregel(s) op aanvraag: prijs nog bepalen.` : "",
      lead.phone ? `Telefoon: ${lead.phone}` : "",
      lead.notes ? `Opmerking klant: ${lead.notes}` : "",
    ].filter(Boolean).join("\n"),
    valueExVat: plan.totals.priceExcl || null,
    url: planUrl,
  });

  return NextResponse.json({ ok: true, id, token, planUrl, stored, mailed, plan });
}
