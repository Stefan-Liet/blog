import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SECTORS, sectorExample, sectorLabel } from "@/lib/sectors";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { WhitepaperCta } from "@/components/WhitepaperCta";
import { LichtplanTool } from "@/components/lichtplan/Tool";
import { TermLinks } from "@/components/TermLinks";
import { photos } from "@/lib/images";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "/lichtplan/",
  { title: "Lichtplan maken voor uw bedrijf", description: "Maak gratis een lichtplan voor uw bedrijfspand volgens NEN-EN 12464-1." },
  { openGraph: { images: [{ url: photos.tekentafel.src, width: 1600, height: 1067 }] } },
);

/** De lichtplanmaker in feiten: voor bezoekers die willen weten wat ze krijgen, en voor zoekmachines en AI-assistenten. */
const FACTS: [string, string][] = [
  ["Voor wie", "Ondernemers, facility managers en installateurs. Voor bedrijfsruimtes, niet voor woonkamers of andere woonruimtes."],
  ["Kosten", "Gratis en vrijblijvend. U heeft geen account nodig."],
  ["Wat u invult", "Een plattegrond (JPG of PNG) of zelf getekende ruimtes, met per ruimte het gebruik, de plafondhoogte en het soort plafond."],
  ["Wat u krijgt", "Aantal en plaats van de armaturen, lux per ruimte en werkplek, verbruik, besparing, productlijst en een indicatieve offerte."],
  ["Norm", "NEN-EN 12464-1:2021, voor zeventien soorten bedrijfsruimtes."],
  ["Controle", `Een specialist van ${site.owner} controleert het plan voordat u een definitieve offerte krijgt.`],
];

const EXAMPLES = ["kantoor", "magazijn", "bedrijfshal", "werkplaats", "winkel", "parkeergarage"].flatMap((slug) => {
  const s = SECTORS.find((x) => x.slug === slug);
  const ex = s && sectorExample(s);
  return s?.example && s.preset && ex?.r.fixture ? [{ s, r: ex.r, w: s.example.w, d: s.example.d, h: s.preset.room.ceilingHeight }] : [];
});
const kind = (name: string) => (/highbay/i.test(name) ? "highbays" : /downlight/i.test(name) ? "downlights" : /waterdicht/i.test(name) ? "waterdichte armaturen" : /paneel/i.test(name) ? "panelen" : "armaturen");
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });

const STEPS = [
  ["Upload of teken", "Een plattegrond als JPG of PNG, of teken op een raster. Eén bekende maat is genoeg om op schaal te rekenen."],
  ["Ruimtes en werkplekken", "Per ruimte het gebruik, de plafondhoogte en het soort plafond. Bureaus en werkbanken tekent u erbij."],
  ["Lichtplan en offerte", "Aantal en plaats van de armaturen, lux per ruimte en per werkplek, verbruik en een indicatieve offerte."],
];

/** Onderdelen van een goed lichtplan en waar u ze voor gebruikt. */
const PARTS: [string, string, string][] = [
  ["Plattegrond met armaturen", "Waar elk armatuur komt en hoe ver ze uit elkaar hangen", "De installateur"],
  ["Verlichtingssterkte (lux)", "Hoeveel licht er gemiddeld en per werkplek valt", "Toets aan NEN-EN 12464-1"],
  ["Gelijkmatigheid (U0)", "Of er geen donkere plekken ontstaan", "Toets aan NEN-EN 12464-1"],
  ["Productlijst", "Type, vermogen, lichtstroom, UGR en IP-waarde", "Inkoop en vergelijken van offertes"],
  ["Verbruik en besparing", "kWh per jaar, naast de huidige verlichting", "Beslissing en energiebesparingsplicht"],
];

const FAQ: [string, string][] = [
  [
    "Kan ik ook een lichtplan voor een openbare ruimte maken?",
    "Voor openbare gebouwen zoals een school, bibliotheek of parkeergarage wel: daar rekent de tool met dezelfde norm. Voor straten, pleinen en terreinen buiten gelden andere normen. Daarvoor maakt een specialist een plan op maat.",
  ],
  [
    "Krijg ik ook gratis lichtadvies?",
    `Ja. Een specialist van ${site.owner} kijkt het plan na en neemt contact op als er iets beter kan, bijvoorbeeld een ander armatuur of een sensor. Dat kost niets en verplicht u tot niets.`,
  ],
  [
    "Wat is een lichtplan?",
    "Een lichtplan laat zien hoeveel armaturen een ruimte nodig heeft, waar ze komen en hoeveel licht er op de werkplekken valt. Voor bedrijfsruimtes is de norm NEN-EN 12464-1 het uitgangspunt: die schrijft per taak een minimale verlichtingssterkte, gelijkmatigheid, verblindingswaarde (UGR) en kleurweergave voor.",
  ],
  [
    "Hoe kan ik gratis een lichtplan maken?",
    "Met de tool op deze pagina. U uploadt een plattegrond of tekent uw ruimtes op een raster, geeft per ruimte het gebruik en de plafondhoogte aan en ziet direct hoeveel armaturen u nodig heeft. Het volledige plan met productlijst en offerte ontvangt u per e-mail. Er is geen account nodig en u zit nergens aan vast.",
  ],
  [
    "Wat kost een lichtplan?",
    `Een lichtplan via Lampenwijzer is gratis en vrijblijvend. U ontvangt een indicatieve offerte excl. btw; een specialist van ${site.owner} controleert het plan en maakt daarna de definitieve offerte met projectprijzen.`,
  ],
  [
    "Hoeveel lux heeft een kantoor nodig?",
    "Voor schrijven, lezen en beeldschermwerk vraagt NEN-EN 12464-1 500 lux op het werkvlak, een verblindingswaarde (UGR) van maximaal 19 en een kleurweergave van minimaal Ra 80. Gangen hebben genoeg aan 100 lux, een magazijn met opslag aan 100 tot 200 lux en een werkplaats aan 300 tot 500 lux, afhankelijk van het werk.",
  ],
  [
    "Waar moet ik op letten bij een lichtplan voor een bedrijfspand?",
    "Op vijf dingen: genoeg lux op de werkplek, gelijkmatig licht zonder donkere zones, geen verblinding bij beeldschermwerk, een goede kleurweergave en de juiste lichtkleur (meestal 4000 K in kantoren en werkruimtes). Let daarnaast op het verbruik en op noodverlichting langs vluchtroutes.",
  ],
  [
    "Hoe nauwkeurig is het lichtplan?",
    "We rekenen met de lumenmethode, de standaardmethode voor een eerste dimensionering, en controleren elke werkplek apart. Het resultaat is een betrouwbare indicatie. Voor de definitieve berekening en offerte kijkt een specialist mee; voor projecten waar een volledige lichtberekening nodig is, stemt die de vervolgstap met u af.",
  ],
  [
    "Wat gebeurt er met mijn gegevens?",
    `Uw plattegrond en gegevens gebruiken we alleen om het lichtplan en de offerte te maken. ${site.owner} neemt contact op over het plan; we verkopen niets door aan derden.`,
  ],
];

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Lampenwijzer lichtplanmaker",
        alternateName: ["Lichtplantool", "Online lichtplan maken"],
        url: `${site.url}/lichtplan/`,
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        inLanguage: "nl-NL",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        description: metadata.description,
        audience: { "@type": "BusinessAudience", audienceType: "Ondernemers, facility managers en installateurs in Nederland" },
        featureList: [
          "Plattegrond uploaden of ruimtes tekenen",
          "Aantal en plaats van armaturen berekenen met de lumenmethode",
          "Toetsing aan NEN-EN 12464-1: lux, gelijkmatigheid en UGR",
          "Lux per werkplek controleren",
          "Verbruik, besparing en terugverdientijd",
          "Productlijst en indicatieve offerte",
        ],
        provider: { "@id": `${site.url}/#organisatie` },
      },
      {
        "@type": "HowTo",
        name: "Een lichtplan maken voor een bedrijfspand",
        step: STEPS.map(([name, text], i) => ({ "@type": "HowToStep", position: i + 1, name, text })),
      },
      breadcrumbLd([["Lichtplan maken", "/lichtplan/"]]),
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
          <h1>Gratis online een lichtplan maken voor uw bedrijf</h1>
          <p>
            Teken uw ruimtes in en zie hoeveel armaturen u nodig heeft om aan de norm te voldoen. U ontvangt het plan met
            productlijst en een indicatieve offerte van {site.owner}, prijzen excl. btw.
          </p>
        </div>
      </header>
      <section className="section lp-section">
        <div className="wrap">
          <LichtplanTool />
          <TermLinks label="Begrippen in het lichtplan" slugs={["lux", "ugr", "gelijkmatigheid", "werkvlak", "onderhoudsfactor", "lumenmethode", "nen-en-12464-1"]} />
        </div>
      </section>
      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Wat doet de lichtplanmaker?</h2>
            <p>De lichtplanmaker van Lampenwijzer berekent online hoeveel armaturen een bedrijfsruimte nodig heeft om aan de norm te voldoen, en waar ze moeten komen.</p>
          </div>
          <dl className="example">
            {FACTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Voorbeelden: hoeveel armaturen heeft een ruimte nodig?</h2>
            <p>Doorgerekend met dezelfde module als de tool. Uw eigen ruimte kan anders uitvallen door hoogte, plafond en indeling.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr><th scope="col">Ruimte</th><th scope="col">Afmeting en hoogte</th><th scope="col">Norm</th><th scope="col">Uitkomst</th><th scope="col">Vermogen</th></tr>
              </thead>
              <tbody>
                {EXAMPLES.map(({ s, r, w, d, h }) => (
                  <tr key={s.slug}>
                    <th scope="row"><Link href={`/lichtplan/${s.slug}/`}>{sectorLabel(s)}</Link></th>
                    <td>{w} × {d} m, {num.format(h ?? 0)} m hoog</td>
                    <td>{r.targetLux} lux</td>
                    <td>{r.count} {kind(r.fixture!.name)} van {num.format(r.fixture!.watt)} W, {r.achievedLux} lux</td>
                    <td>{num.format(r.watt / r.area)} W/m²</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Wat staat er in een lichtplan?</h2>
            <p>Een verlichtingsplan is meer dan een tekening met stippen. Controleer of deze vijf onderdelen erin staan, ook als u een plan van een ander krijgt.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead><tr><th scope="col">Onderdeel</th><th scope="col">Wat het laat zien</th><th scope="col">Waarvoor u het gebruikt</th></tr></thead>
              <tbody>{PARTS.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="lp-small">
            Bekijk een <Link href="/artikelen/lichtplan-voorbeeld/">uitgewerkt voorbeeld van een lichtplan</Link>, begin met een{" "}
            <Link href="/lichtplan/kantoor/">lichtplan voor uw kantoor</Link> of lees hoe u zelf een{" "}
            <Link href="/artikelen/lichtberekening/">lichtberekening maakt</Link>.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Snel starten per type ruimte</h2>
            <p>Binnen staat de tool al ingesteld op de juiste norm, plafondhoogte en huidige verlichting. Voor buiten, sport en stallen maken we een plan op maat.</p>
          </div>
          <ul className="sector-grid">
            {SECTORS.map((x) => (
              <li key={x.slug}>
                <Link href={`/lichtplan/${x.slug}/`}>
                  <strong>{x.slug.charAt(0).toUpperCase() + x.slug.slice(1)}</strong>
                  <span>{x.preset ? `${x.preset.label}, ${x.preset.room.ceilingHeight} m` : `${sectorLabel(x)}, plan op maat`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section section--steel">
        <div className="wrap">
          <h2>In drie stappen naar uw lichtplan</h2>
          <ol className="lp-how">
            {STEPS.map(([t, d]) => (
              <li key={t}>
                <strong>{t}</strong>
                <span>{d}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap lp-intro lp-intro--spaced">
          <div>
            <h2>Hoe rekenen we?</h2>
            <div className="prose">
              <p>
                Per ruimte nemen we de verlichtingssterkte die de norm NEN-EN 12464-1 voorschrijft: 500 lux voor kantoorwerk,
                300 lux voor een werkplaats, 150 lux voor opslag. Met de lumenmethode berekenen we hoeveel licht er nodig is,
                rekening houdend met de afmetingen, de montagehoogte, de reflectie van wanden en plafond en de vervuiling over de
                levensduur.
              </p>
              <p>
                De armaturen verdelen we in een regelmatig raster, zodat het licht gelijkmatig valt. Op elke werkplek die u
                intekent controleren we apart of er genoeg licht valt; zo nodig plaatsen we extra armaturen.
              </p>
              <p>
                Het resultaat is een indicatief plan. Een specialist van {site.owner} controleert het en maakt de
                definitieve berekening en offerte, met projectprijzen. Meer over de begrippen leest u in{" "}
                <Link href="/artikelen/lumen-en-lux/">lumen en lux uitgelegd</Link>.
              </p>
              <p>
                Wilt u alleen bestaande TL-buizen vervangen? Gebruik dan de{" "}
                <Link href="/tl-naar-led/">TL naar LED keuzehulp</Link>: die vergelijkt LED-buis, ombouw en nieuw armatuur.
              </p>
            </div>
          </div>
          <figure className="cover">
            <Image src={photos.tekentafel.src} alt={photos.tekentafel.alt} width={photos.tekentafel.width} height={photos.tekentafel.height} sizes="(max-width: 960px) 100vw, 520px" />
          </figure>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Veelgestelde vragen over een lichtplan</h2>
          </div>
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
      <WhitepaperCta />
    </>
  );
}
