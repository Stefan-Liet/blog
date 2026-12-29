import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { TlAdvies } from "@/components/TlAdvies";
import { TermLinks } from "@/components/TermLinks";
import { TrustBar } from "@/components/TrustBar";
import { site } from "@/lib/site";

const TITLE = "TL naar LED: keuzehulp en rekenmodule voor LED-buis of armatuur";
const DESC =
  "Welke LED-buis past in uw TL-armatuur, of is een nieuw armatuur slimmer? Vul uw situatie in en vergelijk LED-buis, ombouw en nieuw armatuur op besparing en terugverdientijd.";
const URL = "/tl-naar-led/";
const UPDATED = "2026-12-29";

export const metadata: Metadata = pageMeta("/tl-naar-led/", { title: TITLE, description: DESC });

/** Besparing per buis: systeemvermogen incl. voorschakelapparaat (zelfde factoren als de lichtplantool), 2.500 uur, € 0,25 per kWh. */
const PER_TUBE: string[][] = [
  ["T8 18 W, 60 cm", "22,5 W", "9 W", "34 kWh", "€ 8"],
  ["T8 36 W, 120 cm", "45 W", "18 W", "68 kWh", "€ 17"],
  ["T8 58 W, 150 cm", "69,6 W", "22 W", "119 kWh", "€ 30"],
  ["T5 14 W, 55 cm", "15,4 W", "9 W", "16 kWh", "€ 4"],
  ["T5 21 W, 85 cm", "23,1 W", "12 W", "28 kWh", "€ 7"],
  ["T5 28 W, 115 cm", "30,8 W", "18 W", "32 kWh", "€ 8"],
];

const FAQ: [string, string][] = [
  [
    "Welke LED-buis vervangt een TL-buis van 58 watt?",
    "Een LED-buis van 150 cm met ongeveer 22 W. In ons assortiment zit die als set met een waterdicht armatuur. U bespaart per buis ongeveer 119 kWh per jaar bij 2.500 branduren.",
  ],
  [
    "Kan ik een dubbel TL-armatuur ombouwen naar LED?",
    "Ja, met twee LED-buizen. Soms is één buis genoeg, als er nu te veel licht is; laat dat eerst narekenen. Bij een duo-schakeling op één magnetisch voorschakelapparaat staan de buizen in serie: gebruik dan alleen buizen die de fabrikant daarvoor geschikt noemt.",
  ],
  [
    "Kan ik een TL-buis zomaar vervangen door een LED-buis?",
    "Bij T8 met een starter (magnetisch voorschakelapparaat) meestal wel: u plaatst de LED-buis en vervangt de starter door een LED-starter. Bij een elektronisch voorschakelapparaat (HF) werkt alleen een HF-ledbuis die met dat apparaat compatibel is, of u laat het armatuur ombouwen naar netspanning.",
  ],
  [
    "Hoe zie ik of ik T8 of T5 heb?",
    "Een T8-buis is 26 mm dik en heeft een G13-fitting, een T5-buis is 16 mm dik met een G5-fitting. De lengtes verschillen ook: T8 is 60, 120 of 150 cm, T5 is 55, 85, 115 of 145 cm.",
  ],
  [
    "Wat is beter: een LED-buis of een nieuw armatuur?",
    "Een LED-buis is goedkoper en snel geplaatst, en verdient zich vaak binnen een jaar terug. Een nieuw armatuur verbruikt het minst, geeft nieuwe garantie en is de betere keuze als de armaturen verouderd zijn, de ruimte vochtig is of als er aan beeldschermen wordt gewerkt.",
  ],
  [
    "Wat betekent ombouwen naar netspanning?",
    "Een installateur verwijdert het voorschakelapparaat en sluit de fittingen direct op 230 V aan. Daarna passen alleen nog LED-buizen voor netspanning. Wie een armatuur ombouwt, is verantwoordelijk voor de veiligheid ervan; markeer het armatuur daarom duidelijk.",
  ],
  [
    "Is TL naar LED verplicht?",
    "Valt uw locatie onder de energiebesparingsplicht, dan is TL8 vervangen door LED een erkende maatregel bij meer dan 1.600 branduren per jaar (GF2). Voor TL5 geldt dat vanaf 6.100 branduren (GF3). Daarnaast mogen T5- en T8-buizen sinds 24 augustus 2023 niet meer op de Europese markt worden gebracht.",
  ],
  [
    "Hoe nauwkeurig is deze rekenmodule?",
    "De uitkomst is een indicatie. We rekenen met typische vermogens van TL-buizen met voorschakelapparaat, de opgegeven branduren en de actuele prijzen uit de webshop, omgerekend naar excl. btw. Voor een exact lichtniveau per werkplek maakt u een lichtplan.",
  ],
];

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "TL naar LED keuzehulp",
        url: `${site.url}${URL}`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "nl-NL",
        description: DESC,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        publisher: { "@type": "Organization", name: site.name, url: site.url },
        dateModified: UPDATED,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "TL naar LED", item: `${site.url}${URL}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="page-head lp-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Kruimelpad">
            <Link href="/">Home</Link> / <span>TL naar LED</span>
          </nav>
          <h1 className="h1--long">TL naar LED: welke LED-buis, of toch een nieuw armatuur?</h1>
          <p>
            Vul in wat er nu hangt. U ziet direct welke LED-buis past, wat ombouwen of een nieuw armatuur kost en na hoeveel jaar elke route
            zich terugverdient. Alle prijzen excl. btw.
          </p>
          <TrustBar compact />
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <TlAdvies />
          <TermLinks slugs={["t8-en-t5", "voorschakelapparaat", "branduren", "terugverdientijd", "erkende-maatregelen"]} />
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Past LED-TL in uw bestaande armatuur?</h2>
            <p>Kijk naar de starter en de dikte van de buis. Dan weet u in de meeste gevallen genoeg.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr><th scope="col">Wat u ziet</th><th scope="col">Wat het betekent</th><th scope="col">Welke LED-buis past</th></tr>
              </thead>
              <tbody>
                <tr><td>Buis van 26 mm dik, met een starter</td><td>T8 op een magnetisch voorschakelapparaat (EM)</td><td>LED T8 voor EM, met LED-starter</td></tr>
                <tr><td>Buis van 26 mm dik, zonder starter</td><td>Meestal T8 op een elektronisch voorschakelapparaat (HF)</td><td>LED T8 voor HF als het apparaat compatibel is, anders ombouwen</td></tr>
                <tr><td>Buis van 16 mm dik</td><td>T5, altijd op een elektronisch voorschakelapparaat</td><td>LED T5 voor HF als het apparaat compatibel is, anders ombouwen</td></tr>
                <tr><td>Broze fittingen, verkleurde kap of vocht in het armatuur</td><td>Het armatuur is aan vervanging toe</td><td>Geen: kies een nieuw LED-armatuur</td></tr>
              </tbody>
            </table>
          </div>
          <div className="section__head" style={{ marginTop: "var(--space-5)" }}>
            <h2>Wat bespaart u per TL-buis?</h2>
            <p>Per buis, bij 2.500 branduren per jaar en € 0,25 per kWh. Vermenigvuldig met uw aantal buizen.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr><th scope="col">TL-buis</th><th scope="col">Verbruik nu, met voorschakelapparaat</th><th scope="col">LED-buis op netspanning</th><th scope="col">Besparing per jaar</th><th scope="col">In euro</th></tr>
              </thead>
              <tbody>{PER_TUBE.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="lp-small">
            Blijft het oude voorschakelapparaat in het armatuur zitten, dan is de besparing iets kleiner. Let bij de keuze ook op de lumen: niet elke
            LED-buis geeft evenveel licht als de oude TL. De maten en lichtstromen staan in <Link href="/artikelen/led-tl-buis/">LED TL-buis kiezen</Link>.
          </p>
          <div className="section__head" style={{ marginTop: "var(--space-5)" }}>
            <h2>Drie manieren om over te stappen</h2>
            <p>Welke route past, hangt af van het voorschakelapparaat, de staat van de armaturen en de ruimte.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr><th scope="col">Route</th><th scope="col">Wanneer</th><th scope="col">Wie</th></tr>
              </thead>
              <tbody>
                <tr><td><strong>LED-buis op bestaand voorschakelapparaat</strong></td><td>T8 met starter (EM), of T5 met een compatibel HF-apparaat. Armaturen in goede staat.</td><td>Zelf of eigen technische dienst</td></tr>
                <tr><td><strong>Ombouwen naar netspanning</strong></td><td>HF-apparaat dat niet compatibel is of storingen geeft; laagste verbruik met behoud van armatuur.</td><td>Installateur</td></tr>
                <tr><td><strong>Nieuw LED-armatuur</strong></td><td>Verouderde armaturen, vochtige of stoffige ruimte, beeldschermwerk, of geen passende buis (T8 150 cm, T5 145 cm, T5 HO).</td><td>Installateur</td></tr>
              </tbody>
            </table>
          </div>
          <p className="lp-small">
            Meer achtergrond: <Link href="/artikelen/tl-vervangen-door-led/">TL vervangen door LED</Link>,{" "}
            <Link href="/artikelen/em-hf-mains-led-tl/">EM, HF of mains</Link>,{" "}
            <Link href="/artikelen/led-buis-of-nieuw-armatuur/">LED-buis of nieuw armatuur</Link> en{" "}
            <Link href="/artikelen/t5-of-t8-led-tl/">T5 of T8</Link>. Valt u onder de{" "}
            <Link href="/energiebesparingsplicht/">energiebesparingsplicht</Link>? Dan telt TL naar LED als erkende maatregel.{" "}
            Wilt u nieuwe armaturen? <Link href="/lichtplan/">Bereken het aantal met een lichtplan</Link>.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Veelgestelde vragen</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
