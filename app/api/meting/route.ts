import { saveMeting, storeConfigured } from "@/lib/lichtplan/store";
import { sanitizeMeting } from "@/lib/meting";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|monitor/i;
const klaar = () => new Response(null, { status: 204 });

/** Ontvangt de tellingen uit components/Meting.tsx. Slaat niets op over de afzender en geeft nooit een fout terug aan de bezoeker. */
export async function POST(req: Request) {
  // Alleen de echte site telt mee, niet de previews van Vercel.
  if (!storeConfigured() || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")) return klaar();
  if (BOT.test(req.headers.get("user-agent") ?? "bot")) return klaar();
  if ((req.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") return klaar();
  try {
    const tekst = await req.text();
    const meting = tekst.length <= 30_000 ? sanitizeMeting(JSON.parse(tekst)) : null;
    if (meting) await saveMeting(meting);
  } catch (e) {
    console.error("meting opslaan mislukt", e);
  }
  return klaar();
}
