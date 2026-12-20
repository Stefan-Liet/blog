// E-mail via Resend (REST-API, geen extra pakket). Zonder RESEND_API_KEY wordt er niets verstuurd
// en meldt de API dat terug; de lead staat dan wel in Supabase.
import type { Plan } from "./types";
import type { Lead } from "./validate";

const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.MAIL_FROM ?? "Lampenwijzer <lichtplan@lampenwijzer.nl>";
const SALES = process.env.SALES_EMAIL ?? "stefan@lampgoedkoop.nl";

export const mailConfigured = () => Boolean(KEY);

const eur = (v: number) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(v);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Attachment = { filename: string; content: string };

async function send(to: string, subject: string, html: string, opts: { replyTo?: string; attachments?: Attachment[] } = {}) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, reply_to: opts.replyTo, attachments: opts.attachments }),
  });
  if (!res.ok) throw new Error(`resend: ${res.status} ${await res.text()}`);
}

function planTable(plan: Plan) {
  const rows = plan.rooms
    .map(
      (r) => `<tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e5e7">${esc(r.name)}<br><span style="color:#55626a;font-size:13px">${esc(r.typeLabel)}, ${r.area} m²</span></td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e5e7">${r.count}× ${esc(r.fixture?.name ?? "maatwerk")}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e5e7;white-space:nowrap">${r.achievedLux !== null ? `${r.achievedLux} lux (norm ${r.targetLux})` : r.mode === "ombouwen" ? "ombouw" : "-"}</td>
      </tr>`,
    )
    .join("");
  const lines = plan.lines
    .map(
      (l) => `<tr>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e5e7">${l.qty}×</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e5e7">${esc(l.name)}${l.sku ? `<br><span style="color:#55626a;font-size:13px">art. ${esc(l.sku)}${!l.onRequest && l.inStock === false ? " · levertijd op aanvraag" : ""}</span>` : ""}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #e2e5e7;text-align:right;white-space:nowrap">${l.unitPrice !== null ? eur((l.unitPrice / 1.21) * l.qty) : "op aanvraag"}</td>
      </tr>`,
    )
    .join("");
  return `
  <h2 style="font-size:18px;margin:24px 0 8px">Lichtplan per ruimte</h2>
  <table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table>
  <h2 style="font-size:18px;margin:24px 0 8px">Indicatieve offerte</h2>
  <table style="border-collapse:collapse;width:100%;font-size:14px">${lines}
    <tr><td></td><td style="padding:8px;font-weight:bold">Totaal excl. btw${plan.totals.hasOnRequest ? " (zonder posten op aanvraag)" : ""}</td>
    <td style="padding:8px;text-align:right;font-weight:bold">${eur(plan.totals.priceExcl)}</td></tr>
  </table>
  <p style="font-size:14px;color:#55626a">Verwacht verbruik: ${plan.totals.kwhPerYear.toLocaleString("nl-NL")} kWh per jaar (ca. ${eur(plan.totals.costPerYear)}).${
    plan.totals.savingPerYear ? ` Besparing door ombouw: ca. ${eur(plan.totals.savingPerYear)} per jaar.` : ""
  }</p>`;
}

const wrap = (body: string) => `<!doctype html><html><body style="margin:0;background:#f6f3ec;font-family:Arial,sans-serif;color:#333333">
<div style="max-width:640px;margin:0 auto;padding:24px;background:#fffdf8">
<p style="font-size:22px;font-weight:bold;margin:0 0 16px">Lampen<span style="color:#ed9204">wijzer</span></p>
${body}
<p style="font-size:12px;color:#55626a;margin-top:32px">Lampenwijzer is een initiatief van Lampgoedkoop Pro.</p>
</div></body></html>`;

export async function sendCustomerMail(lead: Lead, plan: Plan, planUrl: string | null) {
  const html = wrap(`
  <p>Beste ${esc(lead.name)},</p>
  <p>Bedankt voor het intekenen van uw ruimte. Hieronder staat het indicatieve lichtplan voor ${esc(lead.company)}.
  Een specialist van Lampgoedkoop Pro controleert het plan en stuurt u binnen één werkdag de definitieve offerte, met projectprijzen.</p>
  ${planUrl ? `<p><a href="${planUrl}" style="display:inline-block;background:#f6931d;color:#ffffff;padding:12px 18px;border-radius:4px;text-decoration:none">Bekijk uw lichtplan online</a></p>` : ""}
  ${planTable(plan)}
  <p style="font-size:13px;color:#55626a">Dit plan is een indicatie op basis van de lumenmethode en de norm NEN-EN 12464-1. Prijzen zijn indicatief.</p>`);
  await send(lead.email, `Uw lichtplan voor ${lead.company}`, html, { replyTo: SALES });
}

export async function sendSalesMail(lead: Lead, plan: Plan, planUrl: string | null, floorplan: Attachment | null) {
  const html = wrap(`
  <p style="font-size:18px;font-weight:bold">Nieuwe lichtplan-aanvraag</p>
  <table style="font-size:14px">
    <tr><td style="padding-right:12px">Naam</td><td>${esc(lead.name)}</td></tr>
    <tr><td style="padding-right:12px">Bedrijf</td><td>${esc(lead.company)}</td></tr>
    <tr><td style="padding-right:12px">E-mail</td><td><a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a></td></tr>
    <tr><td style="padding-right:12px">Telefoon</td><td>${esc(lead.phone || "-")}</td></tr>
    <tr><td style="padding-right:12px">Nieuwsbrief</td><td>${lead.marketing ? "ja" : "nee"}</td></tr>
  </table>
  ${lead.notes ? `<p><strong>Opmerking:</strong><br>${esc(lead.notes).replace(/\n/g, "<br>")}</p>` : ""}
  ${planUrl ? `<p><a href="${planUrl}">Lichtplan online bekijken</a></p>` : ""}
  ${planTable(plan)}
  ${plan.rooms.some((r) => r.warnings.length) ? `<h2 style="font-size:18px">Aandachtspunten</h2><ul>${plan.rooms.flatMap((r) => r.warnings.map((w) => `<li>${esc(r.name)}: ${esc(w)}</li>`)).join("")}</ul>` : ""}`);
  await send(SALES, `Lichtplan-aanvraag: ${lead.company} (${plan.totals.fixtures} armaturen)`, html, {
    replyTo: lead.email,
    attachments: floorplan ? [floorplan] : undefined,
  });
}

export async function sendDownloadMails(lead: Lead, doc: { title: string; url: string }, meta: { role: string; locations: string }) {
  await send(
    lead.email,
    doc.title,
    wrap(`
  <p>Beste ${esc(lead.name)},</p>
  <p>Bedankt voor uw interesse. Hier is uw download:</p>
  <p><a href="${doc.url}" style="display:inline-block;background:#f6931d;color:#14181b;padding:12px 18px;border-radius:6px;text-decoration:none;font-weight:bold">${esc(doc.title)} (PDF)</a></p>
  <p>Wilt u weten wat de overstap voor uw eigen pand oplevert? Maak een gratis lichtplan met besparing en terugverdientijd op <a href="https://www.lampenwijzer.nl/lichtplan/">lampenwijzer.nl/lichtplan</a>, of beantwoord deze mail met uw vraag.</p>`),
    { replyTo: SALES },
  );
  await send(
    SALES,
    `Download: ${lead.company} (${doc.title})`,
    wrap(`
  <p style="font-size:18px;font-weight:bold">Nieuwe download</p>
  <table style="font-size:14px">
    <tr><td style="padding-right:12px">Document</td><td>${esc(doc.title)}</td></tr>
    <tr><td style="padding-right:12px">Naam</td><td>${esc(lead.name)}</td></tr>
    <tr><td style="padding-right:12px">Bedrijf</td><td>${esc(lead.company)}</td></tr>
    <tr><td style="padding-right:12px">E-mail</td><td><a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a></td></tr>
    <tr><td style="padding-right:12px">Telefoon</td><td>${esc(lead.phone || "-")}</td></tr>
    <tr><td style="padding-right:12px">Functie</td><td>${esc(meta.role || "-")}</td></tr>
    <tr><td style="padding-right:12px">Aantal locaties</td><td>${esc(meta.locations || "-")}</td></tr>
    <tr><td style="padding-right:12px">Nieuwsbrief</td><td>${lead.marketing ? "ja" : "nee"}</td></tr>
  </table>`),
    { replyTo: lead.email },
  );
}

export async function sendAanvraagMails(lead: Lead, topic: string) {
  await send(
    lead.email,
    `Uw aanvraag: ${topic}`,
    wrap(`
  <p>Beste ${esc(lead.name)},</p>
  <p>Bedankt voor uw aanvraag voor ${esc(topic.toLowerCase())}. Een specialist van Lampgoedkoop Pro bekijkt uw gegevens en neemt binnen één werkdag contact met u op.</p>
  <p>Heeft u tekeningen of foto's? Beantwoord deze mail en stuur ze mee.</p>`),
    { replyTo: SALES },
  );
  await send(
    SALES,
    `Aanvraag op maat: ${lead.company} (${topic})`,
    wrap(`
  <p style="font-size:18px;font-weight:bold">Aanvraag lichtplan op maat: ${esc(topic)}</p>
  <table style="font-size:14px">
    <tr><td style="padding-right:12px">Naam</td><td>${esc(lead.name)}</td></tr>
    <tr><td style="padding-right:12px">Bedrijf</td><td>${esc(lead.company)}</td></tr>
    <tr><td style="padding-right:12px">E-mail</td><td><a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a></td></tr>
    <tr><td style="padding-right:12px">Telefoon</td><td>${esc(lead.phone || "-")}</td></tr>
    <tr><td style="padding-right:12px">Nieuwsbrief</td><td>${lead.marketing ? "ja" : "nee"}</td></tr>
  </table>
  ${lead.notes ? `<p><strong>Project:</strong><br>${esc(lead.notes).replace(/\n/g, "<br>")}</p>` : ""}`),
    { replyTo: lead.email },
  );
}
