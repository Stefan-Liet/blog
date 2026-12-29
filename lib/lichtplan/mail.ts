// E-mail via Resend (REST-API, geen extra pakket). Zonder RESEND_API_KEY wordt er niets verstuurd
// en meldt de API dat terug; de lead staat dan wel in Supabase.
import type { Plan } from "./types";
import type { Lead } from "./validate";
import { site, trust } from "@/lib/site";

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

const C = { ink: "#333333", muted: "#5b6770", line: "#e3e6e8", soft: "#f4f5f6", amber: "#f6931d", amberSoft: "#fff4e5" };
const abs = (u: string | null | undefined) => (!u ? null : u.startsWith("/") ? `${site.url}${u}` : u.startsWith("https://") ? u : null);
const td = (extra = "") => `style="padding:8px 10px;border-bottom:1px solid ${C.line};vertical-align:top;${extra}"`;
const th = (extra = "") => `style="padding:8px 10px;border-bottom:2px solid ${C.ink};text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:${C.muted};${extra}"`;
const h2 = (t: string) => `<h2 style="font-size:18px;line-height:1.3;margin:28px 0 10px;color:${C.ink}">${t}</h2>`;

function payback(years: number) {
  if (years < 1) return `ca. ${Math.max(1, Math.round(years * 12))} maanden`;
  return `ca. ${years.toLocaleString("nl-NL", { maximumFractionDigits: 1 })} jaar`;
}

/** Kerncijfers als vier vakken naast elkaar (tabel, want e-mailclients ondersteunen geen flex of grid). */
function kpis(plan: Plan) {
  const t = plan.totals;
  const items: [string, string][] = [
    [String(t.fixtures), "armaturen"],
    [eur(t.priceExcl), `investering excl. btw${t.hasOnRequest ? "*" : ""}`],
    t.savingPerYear ? [eur(t.savingPerYear), "besparing per jaar"] : [`${t.kwhPerYear.toLocaleString("nl-NL")} kWh`, "verbruik per jaar"],
    t.paybackYears ? [payback(t.paybackYears), "terugverdientijd"] : [eur(t.costPerYear), "stroomkosten per jaar"],
  ];
  const cell = ([v, l]: [string, string]) =>
    `<td style="background:${C.soft};border-radius:6px;padding:12px;width:50%;vertical-align:top"><div style="font-size:18px;font-weight:bold;color:${C.ink}">${esc(v)}</div><div style="font-size:12px;color:${C.muted};margin-top:2px">${l}</div></td>`;
  return `<table role="presentation" style="border-collapse:separate;border-spacing:0 6px;width:100%"><tr>${cell(items[0])}<td style="width:6px"></td>${cell(items[1])}</tr><tr>${cell(items[2])}<td style="width:6px"></td>${cell(items[3])}</tr></table>`;
}

function roomsTable(plan: Plan) {
  return `${h2("Lichtplan per ruimte")}
  <table role="presentation" style="border-collapse:collapse;width:100%;font-size:14px">
    <tr><th ${th()}>Ruimte</th><th ${th()}>Armaturen</th><th ${th("text-align:right")}>Lichtniveau</th></tr>
    ${plan.rooms
      .map(
        (r) => `<tr>
      <td ${td()}><strong>${esc(r.name)}</strong><br><span style="color:${C.muted};font-size:13px">${esc(r.typeLabel)}, ${r.area} m²</span></td>
      <td ${td()}>${r.count}× ${esc(r.fixture?.name ?? "maatwerk")}</td>
      <td ${td("text-align:right;white-space:nowrap")}>${r.achievedLux !== null ? `${r.achievedLux} lux<br><span style="color:${C.muted};font-size:13px">norm ${r.targetLux}</span>` : r.mode === "ombouwen" ? "ombouw" : "-"}</td>
    </tr>`,
      )
      .join("")}
  </table>`;
}

function offerTable(plan: Plan) {
  const t = plan.totals;
  const rows = plan.lines
    .map((l) => {
      const unit = l.unitPrice !== null && !l.onRequest ? l.unitPrice / 1.21 : null;
      const img = abs(l.image);
      return `<tr>
      <td ${td("word-break:break-all;font-family:Menlo,Consolas,monospace;font-size:12px;color:" + C.muted)}>${esc(l.sku ?? "-")}</td>
      <td ${td()}><table role="presentation" style="border-collapse:collapse"><tr>${img ? `<td class="m-hide" style="padding:0 10px 0 0;vertical-align:top"><img src="${img}" alt="" width="40" height="40" style="display:block;border-radius:4px;object-fit:contain;background:#fff"></td>` : ""}<td style="padding:0;vertical-align:top">${
        abs(l.url) ? `<a href="${abs(l.url)}" style="color:${C.ink}">${esc(l.name)}</a>` : esc(l.name)
      }${!l.onRequest && l.inStock === false ? `<br><span style="color:${C.muted};font-size:12px">levertijd op aanvraag</span>` : ""}</td></tr></table></td>
      <td ${td("text-align:right")}>${l.qty}</td>
      <td ${td("text-align:right;white-space:nowrap")}>${unit !== null ? eur(unit * l.qty) : "op aanvraag"}</td>
    </tr>`;
    })
    .join("");
  return `${h2("Indicatieve offerte")}
  <p style="margin:0 0 10px"><img src="${site.url}/brand/lampgoedkoop-professional.png" alt="Lampgoedkoop Professional" width="181" height="34" style="display:block"></p>
  <table role="presentation" style="border-collapse:collapse;width:100%;font-size:14px">
    <tr><th ${th()}>Art.nr.</th><th ${th()}>Product</th><th ${th("text-align:right")}>St.</th><th ${th("text-align:right")}>Totaal</th></tr>
    ${rows}
    <tr><td colspan="3" style="padding:10px;font-weight:bold;text-align:right">Totaal excl. btw${t.hasOnRequest ? "*" : ""}</td>
    <td style="padding:10px;text-align:right;font-weight:bold;white-space:nowrap">${eur(t.priceExcl)}</td></tr>
  </table>
  <p style="font-size:13px;color:${C.muted};margin:6px 0 0">${t.priceExcl > 100 ? "Verzending is inbegrepen." : "Exclusief verzendkosten."} Exclusief installatie en bekabeling. Prijzen zijn webshopprijzen excl. btw; de definitieve offerte bevat uw projectprijs.${
    t.hasOnRequest ? ` * Zonder de posten op aanvraag.${t.paybackYears ? " In de terugverdientijd rekenen we voor die posten met een richtprijs, zonder installatiekosten." : ""}` : ""
  }</p>`;
}

/** Oude samenvatting voor de salesmail: compact, zonder opmaak voor de klant. */
function planTable(plan: Plan) {
  return `${roomsTable(plan)}${offerTable(plan)}
  <p style="font-size:14px;color:${C.muted}">Verwacht verbruik: ${plan.totals.kwhPerYear.toLocaleString("nl-NL")} kWh per jaar (ca. ${eur(plan.totals.costPerYear)}).${
    plan.totals.savingPerYear ? ` Besparing: ca. ${eur(plan.totals.savingPerYear)} per jaar.` : ""
  }</p>`;
}

const wrap = (body: string) => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@media (max-width:520px){.m-hide{display:none!important}.m-pad{padding-left:16px!important;padding-right:16px!important}}</style></head>
<body style="margin:0;padding:0;background:${C.soft};font-family:Arial,Helvetica,sans-serif;color:${C.ink};font-size:15px;line-height:1.55">
<table role="presentation" style="border-collapse:collapse;width:100%;background:${C.soft}"><tr><td style="padding:24px 12px">
<table role="presentation" style="border-collapse:collapse;width:100%;max-width:640px;margin:0 auto;background:#ffffff;border-top:4px solid ${C.amber};border-radius:6px">
<tr><td class="m-pad" style="padding:24px 28px 8px"><a href="${site.url}/"><img src="${site.url}/brand/lampenwijzer-mail@2x.png" alt="Lampenwijzer.nl, kennisplatform van Lampgoedkoop Pro" width="270" height="45" style="display:block;border:0"></a></td></tr>
<tr><td class="m-pad" style="padding:8px 28px 28px">${body}</td></tr>
<tr><td style="padding:18px 28px;background:${C.ink};color:#d7dbde;font-size:12px;border-radius:0 0 6px 6px">
${trust.facts.map((f) => `<strong style="color:#ffffff">${f.value}</strong> ${f.label}`).join(" &nbsp;·&nbsp; ")}<br>
<span style="color:#aeb5ba">Lampenwijzer is een initiatief van Lampgoedkoop Pro. ${esc(trust.company)}</span>
</td></tr></table></td></tr></table></body></html>`;

const button = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${href}" style="display:inline-block;background:${C.amber};color:#ffffff;padding:13px 22px;border-radius:6px;text-decoration:none;font-weight:bold">${label}</a></p>`;

export function customerMailHtml(lead: Lead, plan: Plan, planUrl: string | null) {
  return wrap(`
  <h1 style="font-size:22px;line-height:1.3;margin:12px 0 12px">Uw lichtplan voor ${esc(lead.company)}</h1>
  <p style="margin:0 0 12px">Beste ${esc(lead.name)},</p>
  <p style="margin:0 0 16px">Bedankt voor het intekenen van uw ruimtes. Hieronder vindt u de uitkomst. Een specialist van Lampgoedkoop Pro controleert het plan en stuurt u binnen één werkdag de definitieve offerte met projectprijs.</p>
  ${kpis(plan)}
  ${planUrl ? button(planUrl, "Bekijk en download uw lichtplan") : ""}
  ${roomsTable(plan)}
  ${offerTable(plan)}
  ${h2("Zo gaat het verder")}
  <table role="presentation" style="border-collapse:collapse;width:100%;font-size:14px">
    ${[
      ["1", "Controle", "Een specialist loopt uw plan na, ook de plaatsing rond werkplekken en obstakels."],
      ["2", "Definitieve offerte", "U ontvangt binnen één werkdag een offerte met projectprijs en levertijd."],
      ["3", "Levering", "Na uw akkoord leveren we de producten; de levertijd staat in de offerte."],
    ]
      .map(([n, t, d]) => `<tr><td style="padding:6px 12px 6px 0;vertical-align:top;width:28px"><div style="width:26px;height:26px;line-height:26px;border-radius:13px;background:${C.amberSoft};color:${C.ink};text-align:center;font-weight:bold">${n}</div></td><td style="padding:6px 0"><strong>${t}</strong><br><span style="color:${C.muted}">${d}</span></td></tr>`)
      .join("")}
  </table>
  <p style="margin:20px 0 0">Vragen of iets aanpassen? Beantwoord deze e-mail, dan reageert een specialist.</p>
  <p style="font-size:12px;color:${C.muted};margin:16px 0 0">Dit plan is een indicatie op basis van de lumenmethode en NEN-EN 12464-1. Prijzen zijn indicatief.</p>`);
}

export async function sendCustomerMail(lead: Lead, plan: Plan, planUrl: string | null) {
  const html = customerMailHtml(lead, plan, planUrl);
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
