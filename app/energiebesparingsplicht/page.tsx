import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { EbpCheck } from "@/components/EbpCheck";
import { TermLinks } from "@/components/TermLinks";
import { TrustBar } from "@/components/TrustBar";
import { WhitepaperCta } from "@/components/WhitepaperCta";
import { site } from "@/lib/site";

const TITLE = "Energiebesparingsplicht 2027 en verlichting: check en maatregelen";
const DESC =
  "Valt uw bedrijf onder de energiebesparingsplicht? Check het in één minuut, zie welke erkende maatregelen voor verlichting gelden en wat er in 2027 verandert.";

export const metadata: Metadata = pageMeta("/energiebesparingsplicht/", { title: TITLE, description: DESC });

const UPDATED = "2026-12-29";

const MEASURES: [string, string, string][] = [
  ["GF1", "Pas een regeling toe op de verlichting, zodat deze buiten gebruikstijden niet onnodig brandt", "Altijd (zelfstandig moment): aanwezigheidsdetectie, tijdschakeling of centraal uit."],
  ["GF2", "Vervang TL8-buizen door ledbuizen (ook T12)", "Bij meer dan 1.600 branduren per jaar, als de armaturen geschikt zijn voor ledbuizen."],
  ["GF3", "Vervang TL5-fluorescentiebuizen door ledbuizen", "Bij meer dan 6.100 branduren per jaar of bij grootschalige vervanging."],
  ["GF4", "Vervang gloei-, halogeen- en spaarlampen door ledlampen", "Bij meer dan 600 branduren per jaar, één-op-één."],
  ["GF5", "Vervang gasontladingslampen door ledlampen", "Bij meer dan 1.000 branduren per jaar."],
  ["GF6", "Vervang montagebalken en lichtlijnen met TL8-buizen door ledarmaturen", "Bij opbouw- en pendelarmaturen met TL8. Kijk bij RVO wanneer de maatregel voor uw situatie geldt."],
  ["GG1", "Vervang armaturen met TL-buizen door ledarmaturen (buitenverlichting)", "Op een natuurlijk moment, zoals renovatie of vervanging."],
  ["FG1", "Plaats een tijdklok samen met een daglichtregeling (terreinverlichting)", "Voor verlichting van terreinen en parkeerplaatsen."],
];

/** Wat er in 2027 verandert, volgens IPLO (geraadpleegd 29 december 2026). */
const CHANGES: [string, string, string][] = [
  ["Terugverdientijd", "Maatregelen tot 5 jaar", "Maatregelen tot 7 jaar"],
  ["Ondergrens", "50.000 kWh of 25.000 m³ aardgasequivalent", "Blijft gelijk. Een eerder genoemde verhoging naar 100.000 kWh staat niet in het voorstel."],
  ["Erkende maatregelenlijst (EML)", "Lijst uit 2023", "Bijgewerkt naar de huidige techniek en kosten"],
  ["Energieprijzen in de berekening", "Vaste prijzen uit de huidige regeling", "Opnieuw vastgesteld"],
  ["Wie rapporteert", "Voor veel locaties nog de drijver van de inrichting", "Degene die de maatregel moet uitvoeren"],
  ["Onderzoeksplicht", "Geldt voor een aantal grote energieverbruikers", "Een deel van deze sectoren gaat naar de informatieplicht"],
];

const REPORT_STEPS: [string, string][] = [
  ["Bepaal of u eronder valt", "Pak de jaarafrekening van stroom en gas per locatie en doe de Wetchecker van RVO."],
  ["Loop de verlichting na", "Noteer per ruimte het type lamp, het aantal en de branduren. Daarmee ziet u welke GF-maatregelen gelden."],
  ["Voer de maatregelen uit", "Of kies een alternatief dat minstens evenveel bespaart. Bewaar facturen en foto's."],
  ["Regel eHerkenning", "Vraag niveau 2+ aan met een machtiging voor RVO, of machtig een intermediair."],
  ["Dien de rapportage in", "Geef per maatregel aan: uitgevoerd, niet uitgevoerd of alternatief. Uiterlijk 1 december 2027."],
];

const FAQ: [string, string][] = [
  [
    "Wat verandert er in 2027 aan de energiebesparingsplicht?",
    "Volgens het voorstel gaat de terugverdientijd van 5 naar 7 jaar en komt er een bijgewerkte erkende maatregelenlijst. De ondergrens van 50.000 kWh of 25.000 m³ aardgasequivalent blijft gelijk. De beoogde ingangsdatum is 1 juli 2027.",
  ],
  [
    "Welke nieuwe EML-maatregelen komen er in 2027?",
    "De definitieve lijst is er nog niet. In 2026 lag een concept ter consultatie. Doordat maatregelen tot 7 jaar mee gaan tellen, kunnen er maatregelen bij komen. Wij werken deze pagina bij zodra de lijst is gepubliceerd.",
  ],
  [
    "Is LED-verlichting sinds 2020 verplicht?",
    "Nee, er is geen algemene LED-verplichting ingegaan in 2020. De verwarring komt door de informatieplicht, waarvoor bedrijven voor het eerst in 2019 moesten rapporteren. Alleen wie onder de energiebesparingsplicht valt, moet de erkende maatregelen voor verlichting nemen.",
  ],
  [
    "Wanneer valt mijn bedrijf onder de energiebesparingsplicht?",
    "Als een locatie per jaar 50.000 kWh elektriciteit of 25.000 m³ aardgasequivalent of meer verbruikt. De grens geldt per locatie, niet per bedrijf. Er zijn uitzonderingen, bijvoorbeeld voor locaties die alleen zelf opgewekte duurzame energie gebruiken en voor vrijstaande gebouwen kleiner dan 50 m².",
  ],
  [
    "Wat moet ik doen als ik eronder val?",
    "U neemt alle energiebesparende maatregelen die zich binnen vijf jaar terugverdienen. In de praktijk werkt u de erkende maatregelenlijst (EML) voor uw activiteiten af. Elke vier jaar rapporteert u via het eLoket van RVO welke maatregelen u heeft genomen: dat is de informatieplicht.",
  ],
  [
    "Wat is de deadline voor de informatieplicht?",
    "De volgende uiterste datum is 1 december 2027. U heeft eHerkenning niveau 2+ nodig met een machtiging voor RVO-diensten. RVO verwacht het nieuwe meldportaal rond april 2027 te openen.",
  ],
  [
    "Wordt de terugverdientijd zeven jaar?",
    "Dat is het voorstel. Een ontwerpbesluit dat op 1 september 2026 aan de Tweede en Eerste Kamer is voorgelegd, verlengt de terugverdientijd van vijf naar zeven jaar, met beoogde ingang op 1 juli 2027. Het besluit is nog niet definitief. Wij passen deze pagina aan zodra het in het Staatsblad staat.",
  ],
  [
    "Is LED-verlichting verplicht?",
    "Niet als zodanig, maar wel via de erkende maatregelen. TL8-buizen vervangen door LED (GF2) geldt bij meer dan 1.600 branduren per jaar, halogeen en spaarlampen (GF4) al vanaf 600 uur. Een regeling die de verlichting buiten gebruikstijden uitschakelt (GF1) geldt altijd.",
  ],
  [
    "Zijn TL-buizen nog te koop?",
    "Sinds 24 augustus 2023 mogen T5- en T8-fluorescentiebuizen niet meer op de Europese markt worden gebracht, omdat de vrijstelling voor kwik in de RoHS-richtlijn is verlopen. Bestaande voorraad mag nog worden verkocht. Bij een defect wordt vervangen dus steeds lastiger.",
  ],
  [
    "Kan ik energie-investeringsaftrek (EIA) krijgen voor LED?",
    "Voor gewone LED-verlichting meestal niet. Op de Energielijst 2026 staat geen aparte code voor LED-verlichting in bedrijfsgebouwen. Efficiënte verlichting kan alleen meetellen binnen de algemene codes voor bestaande of nieuwe gebouwen, en daar moet de terugverdientijd tussen 5 en 25 jaar liggen. Een LED-overstap die zich sneller terugverdient, valt daar dus buiten.",
  ],
  [
    "Wie controleert en wat gebeurt er als ik niets doe?",
    "Meestal is de gemeente het bevoegd gezag; de omgevingsdienst houdt toezicht. Die haalt de meldingen op bij RVO en kan om aanvulling vragen. Na een waarschuwing kan een last onder dwangsom volgen.",
  ],
];

const SOURCES: [string, string][] = [
  ["RVO: Over de energiebesparingsplicht", "https://www.rvo.nl/onderwerpen/energiebesparingsplicht/over-de-energiebesparingplicht"],
  ["RVO: Informatieplicht energiebesparing", "https://www.rvo.nl/onderwerpen/energiebesparingsplicht/informatieplicht-energiebesparing"],
  ["RVO: Erkende maatregelenlijsten (EML)", "https://www.rvo.nl/onderwerpen/energiebesparingsplicht/eml"],
  ["RVO: maatregel GF2, TL8 naar LED", "https://www.rvo.nl/energiemaatregelen/gf2"],
  ["IPLO: ontwikkelingen energiebesparingsplicht 2027", "https://iplo.nl/thema/energiebesparing/ontwikkeling-wetgeving-energiebesparing/ontwikkelingen-energiebesparingsplicht-2027/"],
  ["Eerste Kamer: voorhang ontwerpbesluit (1 september 2026)", "https://www.eerstekamer.nl/brief_in/20260901/voorhang_amvb_actualisatie/f=/vn0nd0xor6u3.pdf"],
  ["RVO: Energielijst 2026 (EIA)", "https://www.rvo.nl/sites/default/files/2025-12/Brochure%20EIA%20-%20Energielijst%202026.pdf"],
];

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: TITLE,
        description: DESC,
        url: `${site.url}/energiebesparingsplicht/`,
        dateModified: UPDATED,
        inLanguage: "nl-NL",
        publisher: { "@type": "Organization", name: site.name, url: site.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Energiebesparingsplicht", item: `${site.url}/energiebesparingsplicht/` },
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
            <Link href="/">Home</Link> / <span>Energiebesparingsplicht</span>
          </nav>
          <h1 className="h1--long">Energiebesparingsplicht en verlichting: wat moet u vóór 1 december 2027 regelen?</h1>
          <p>
            Verbruikt uw locatie 50.000 kWh of 25.000 m³ aardgasequivalent per jaar of meer, dan moet u alle maatregelen nemen die zich
            binnen vijf jaar terugverdienen, en dat uiterlijk 1 december 2027 melden. Voor verlichting staan daarvoor eigen maatregelen op de erkende lijst.
            Check hieronder in één minuut waar u staat.
          </p>
          <TrustBar compact />
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <EbpCheck />
          <TermLinks slugs={["energiebesparingsplicht", "erkende-maatregelen", "branduren", "terugverdientijd", "eia"]} />
          <p className="lp-muted lp-small">
            Deze check is een hulpmiddel, geen juridisch advies. Of de plicht voor uw locatie geldt, en welke maatregelen precies, leest u bij RVO.
          </p>
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Erkende maatregelen voor verlichting</h2>
            <p>Uit de erkende maatregelenlijst (EML) van RVO. Voor elke maatregel die op u van toepassing is, voert u hem uit of neemt u een gelijkwaardig alternatief.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr><th scope="col">Code</th><th scope="col">Maatregel</th><th scope="col">Wanneer</th></tr>
              </thead>
              <tbody>
                {MEASURES.map(([c, m, w]) => (
                  <tr key={c}><td><strong>{c}</strong></td><td>{m}</td><td>{w}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="lp-small">
            Twijfelt u tussen ledbuizen en nieuwe armaturen? Lees <Link href="/artikelen/led-buis-of-nieuw-armatuur/">LED-buis of nieuw armatuur</Link>,
            of laat de <Link href="/lichtplan/">lichtplan-tool</Link> beide varianten doorrekenen met terugverdientijd.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Wijzigingen in 2027: wat verandert er?</h2>
            <p>Het voorstel naast de regels van nu. Tot publicatie in het Staatsblad gelden de huidige regels.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr><th scope="col">Onderwerp</th><th scope="col">Nu</th><th scope="col">Voorstel voor 2027</th></tr>
              </thead>
              <tbody>
                {CHANGES.map(([a, b, c]) => <tr key={a}><td><strong>{a}</strong></td><td>{b}</td><td>{c}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p className="lp-small">
            Voor verlichting is vooral de terugverdientijd van belang. Een nieuw LED-armatuur dat zich in zes jaar terugverdient, valt nu buiten de
            plicht en straks waarschijnlijk erbinnen. Hoe u dat uitrekent, leest u in{" "}
            <Link href="/artikelen/terugverdientijd-led-verlichting/">de terugverdientijd van LED-verlichting berekenen</Link>.
          </p>
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <h2>In vijf stappen voldoen aan de informatieplicht</h2>
          <ol className="lp-how">
            {REPORT_STEPS.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Tijdlijn</h2>
            <p>Wat al geldt en wat eraan komt.</p>
          </div>
          <p className="lp-small">Wat u precies rapporteert en wie dat doet, leest u in <Link href="/artikelen/informatieplicht-energiebesparing/">informatieplicht energiebesparing 2027</Link>.</p>
          <ol className="timeline">
            <li><time>24 aug 2023</time><span>T5- en T8-fluorescentiebuizen mogen niet meer op de EU-markt worden gebracht (RoHS). Voorraad mag nog worden verkocht.</span></li>
            <li><time>1 dec 2023</time><span>Vorige deadline informatieplicht. Te laat? Dan meldt u zo snel mogelijk.</span></li>
            <li><time>januari 2027</time><span>RVO publiceert de concept-EML voor 2027.<span className="tag">verwacht</span></span></li>
            <li><time>april 2027</time><span>Nieuw meldportaal van RVO open.<span className="tag">verwacht</span></span></li>
            <li><time>mei 2027</time><span>Definitieve EML in de Staatscourant.<span className="tag">verwacht</span></span></li>
            <li><time>1 juli 2027</time><span>Terugverdientijd van 5 naar 7 jaar; kleine huurders (winkels, kantoren) melden zelf hun maatregelen.<span className="tag">voorstel</span></span></li>
            <li><time>1 dec 2027</time><span>Uiterste datum informatieplicht en onderzoeksplicht.</span></li>
          </ol>
        </div>
      </section>

      <section className="section section--steel">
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
          <div className="sources">
            <h3>Bronnen</h3>
            <ul>
              {SOURCES.map(([l, u]) => <li key={u}><a href={u} rel="noopener nofollow">{l}</a></li>)}
            </ul>
          </div>
        </div>
      </section>

      <WhitepaperCta />
    </>
  );
}
