import type { Metadata } from "next";
import Link from "next/link";
import { Calculator } from "@/components/Calculator";
import { TermLinks } from "@/components/TermLinks";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const URL = "/calculators/led-besparing/";
const TITLE = "LED-besparing berekenen";
const DESC = "Bereken wat het vervangen van TL-, PL- of halogeenverlichting door LED uw bedrijf per jaar bespaart.";

export const metadata: Metadata = pageMeta(URL, { title: TITLE, description: DESC });

const EXAMPLES = {
  head: ["", "TL in een werkplaats", "Halogeenspots in een winkel"],
  rows: [
    ["Aantal lampen", "100", "60"],
    ["Vermogen nu", "36 W", "50 W"],
    ["Vermogen met LED", "18 W", "5 W"],
    ["Branduren per jaar", "3.000", "3.000"],
    ["Besparing in stroom", "5.400 kWh", "8.100 kWh"],
    ["Besparing in geld", "€ 1.350 per jaar", "€ 2.025 per jaar"],
    ["Investering (voorbeeld)", "€ 2.700", "€ 900"],
    ["Terugverdientijd", "2,0 jaar", "0,4 jaar, ruim 5 maanden"],
  ],
};

const FAQ: [string, string][] = [
  [
    "Hoe bereken ik de besparing van LED-verlichting?",
    "Trek het LED-vermogen af van het huidige vermogen, vermenigvuldig met het aantal lampen en de branduren per jaar en deel door 1.000. Dat is de besparing in kWh. Vermenigvuldig die met uw stroomprijs voor het bedrag per jaar.",
  ],
  [
    "Hoeveel branduren moet ik invullen?",
    "Tel de uren dat er gewerkt wordt, plus de tijd dat het licht ervoor en erna aan staat. Als richtwaarde rekenen we voor een kantoor met 2.500 uur per jaar, voor een winkel of magazijn met 3.000 uur en voor een productiehal met 4.000 uur.",
  ],
  [
    "Hoe snel verdient LED zich terug?",
    "Dat hangt vooral af van de branduren, het verschil in vermogen en de montagekosten. Deel de totale investering door de besparing per jaar. In het voorbeeld met 100 TL-buizen en een investering van € 2.700 is dat 2 jaar.",
  ],
  [
    "Waarom valt mijn echte besparing vaak hoger uit?",
    "Een oud voorschakelapparaat verbruikt zelf ook stroom. Een TL-buis van 36 W op een magnetisch voorschakelapparaat neemt samen ongeveer 45 W op. Vul 45 W in als huidig vermogen als u dat wilt meerekenen. Een LED-buis op datzelfde apparaat verliest ongeveer 10% extra.",
  ],
  [
    "Kan ik hiermee ook nieuwe armaturen doorrekenen?",
    "Alleen als u het aantal en het vermogen al weet. Bij nieuwe armaturen verandert het aantal vaak. Maak dan eerst een gratis lichtplan: dat berekent hoeveel armaturen u nodig heeft, wat ze verbruiken en wat de overstap bespaart.",
  ],
];

export default function Page() {
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "LED-besparingscalculator",
        url: `${site.url}${URL}`,
        description: metadata.description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "nl-NL",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        publisher: { "@id": `${site.url}/#organisatie` },
      },
      breadcrumbLd([["LED-besparing berekenen", URL]]),
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="page-head">
        <div className="wrap">
          <h1>LED-besparing berekenen voor uw bedrijf</h1>
          <p>Kies wat u vervangt en vul uw aantallen in. U ziet direct hoeveel stroom en geld LED per jaar scheelt en wanneer de investering is terugverdiend.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap calc-page">
          <Calculator proUrl={site.proUrl} />
          <TermLinks slugs={["branduren", "lichtrendement", "voorschakelapparaat", "terugverdientijd", "energiebesparingsplicht"]} />
        </div>
      </section>
      <section className="section section--steel">
        <div className="wrap prose">
          <h2>Zo berekent u de besparing van LED</h2>
          <p>De calculator gebruikt drie formules:</p>
          <ol>
            <li><strong>Besparing in kWh</strong> = aantal lampen × (huidig vermogen − LED-vermogen) × branduren ÷ 1.000</li>
            <li><strong>Besparing in euro&apos;s</strong> = besparing in kWh × stroomprijs</li>
            <li><strong>Terugverdientijd in jaren</strong> = investering ÷ besparing per jaar</li>
          </ol>
          <p>
            Hoe meer uren het licht brandt, hoe sneller LED zich terugverdient. De uitleg per stap staat in{" "}
            <Link href="/artikelen/terugverdientijd-led-verlichting/">terugverdientijd van LED-verlichting berekenen</Link>.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Twee rekenvoorbeelden</h2>
            <p>Bij een stroomprijs van € 0,25 per kWh. De investering is een voorbeeldbedrag voor lampen en montage; vul uw eigen offerte in.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead><tr>{EXAMPLES.head.map((h, i) => (i ? <th key={h} scope="col">{h}</th> : <td key="leeg" />))}</tr></thead>
              <tbody>
                {EXAMPLES.rows.map(([label, ...cells]) => (
                  <tr key={label}><th scope="row">{label}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lp-small">
            Vervangt u TL-buizen en weet u niet welke LED-buis past? Gebruik de <Link href="/tl-naar-led/">TL naar LED keuzehulp</Link>. Komen er
            nieuwe armaturen, <Link href="/lichtplan/">bereken dan eerst met een lichtplan</Link> hoeveel u er nodig heeft.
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
