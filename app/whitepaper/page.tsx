import type { Metadata } from "next";
import Link from "next/link";
import { TrustBar } from "@/components/TrustBar";
import { WhitepaperForm } from "@/components/WhitepaperForm";
import { WHITEPAPER } from "@/lib/whitepapers";

const DESC =
  "Gratis checklist voor facility managers en ondernemers: valt u onder de energiebesparingsplicht, welke verlichtingsmaatregelen gelden en wat moet u vóór 1 december 2027 melden.";

export const metadata: Metadata = {
  title: `${WHITEPAPER.title} (gratis PDF)`,
  description: DESC,
  alternates: { canonical: "/whitepaper/" },
};

const CONTENTS = [
  "Valt u eronder? De grenzen per locatie en de uitzonderingen",
  "Alle erkende maatregelen voor verlichting (GF1 t/m GF5, GG1, FG1) met branduren",
  "Wat er in 2027 verandert: nieuwe EML, zeven jaar terugverdientijd, huurders",
  "Informatieplicht in vijf stappen: van inventarisatie tot melding in het eLoket",
  "Inventarisatieformulier om per ruimte uw verlichting vast te leggen",
  "Rekenvoorbeeld: TL8 naar LED met besparing en terugverdientijd",
  "LED-buis of nieuw armatuur: de afweging",
  "Tijdlijn en bronnen",
];

export default function Page() {
  return (
    <>
      <header className="page-head lp-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Kruimelpad">
            <Link href="/">Home</Link> / <Link href="/energiebesparingsplicht/">Energiebesparingsplicht</Link> / <span>Checklist</span>
          </nav>
          <p className="eyebrow">Gratis whitepaper · PDF · {WHITEPAPER.pages} pagina&apos;s</p>
          <h1 className="h1--long">{WHITEPAPER.title}</h1>
          <p>{DESC}</p>
        </div>
      </header>
      <section className="section">
        <div className="wrap wp-grid">
          <div>
            <h2>Wat staat erin</h2>
            <ol className="wp-contents">
              {CONTENTS.map((c) => <li key={c}>{c}</li>)}
            </ol>
            <p>
              Geschreven voor facility managers, ondernemers en installateurs die de informatieplicht van 2027 willen voorbereiden zonder
              zich door de regelgeving te hoeven werken. Met verwijzingen naar RVO, zodat u alles kunt nalezen.
            </p>
            <TrustBar compact />
          </div>
          <WhitepaperForm />
        </div>
      </section>
    </>
  );
}
