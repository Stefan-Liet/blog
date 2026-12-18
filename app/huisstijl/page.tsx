import type { Metadata } from "next";
import { Logo, Mark } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Huisstijl en logo",
  description: "Het logo, de kleuren en de typografie van Lampenwijzer, onderdeel van de Pro-familie.",
  robots: { index: false },
};

const COLORS = [
  { bg: "#F6931D", name: "Oranje", hex: "#F6931D", use: "Hoofdactie, met witte tekst. Nooit als tekstkleur op wit." },
  { bg: "#55626A", name: "Leigrijs", hex: "#55626A", use: "Menubalk, footer, donkere vlakken, secundaire tekst" },
  { bg: "#333333", name: "Tekst", hex: "#333333", use: "Koppen en lopende tekst" },
  { bg: "#1D80F6", name: "Actieblauw", hex: "#1D80F6", use: "Productacties: Bekijk product" },
  { bg: "#1A6FD6", name: "Linkblauw", hex: "#1A6FD6", use: "Tekstlinks" },
  { bg: "#F6F6F6", name: "Lichtgrijs", hex: "#F6F6F6", use: "Hero, banden en reclameblokken" },
  { bg: "#E2E5E7", name: "Lijn", hex: "#E2E5E7", use: "Haarlijnen en kaartranden" },
  { bg: "#7A848A", name: "Logogrijs", hex: "#7A848A", use: "Alleen in het logo" },
];

export default function Page() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Huisstijl Lampenwijzer</h1>
          <p>Lampenwijzer hoort bij de Pro-familie: dezelfde letter, kleuren en vormen als Lampgoedkoop Pro.</p>
        </div>
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section__head"><h2>Logo</h2><p>Een L van twee lichtbanen in Pro-oranje: de schuine baan valt als een lichtbundel op de liggende. Het woordmerk is Lampenwijzer in antraciet met .nl in oranje. Gebruik het logo op wit, lichtgrijs of antraciet en houd rondom minimaal de helft van de hoogte van het beeldmerk vrij.</p></div>
          <div className="brand-grid">
            <div className="brand-tile brand-tile--paper"><Logo size={56} withTagline /></div>
            <div className="brand-tile brand-tile--ink"><Logo size={56} tone="inverse" /></div>
            <div className="brand-tile brand-tile--paper"><Mark size={120} /></div>
          </div>
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head"><h2>Kleur</h2><p>Wit en lichtgrijs dragen de pagina, leigrijs geeft houvast. Oranje is voor de hoofdactie, blauw voor producten.</p></div>
          <div className="swatches">
            {COLORS.map((c) => (
              <div key={c.hex} className="swatch">
                <div className="swatch__chip" style={{ background: c.bg }} />
                <div className="swatch__body"><strong>{c.name}</strong><span>{c.hex}</span><span>{c.use}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section__head"><h2>Typografie</h2></div>
          <div className="type-specimen">
            <div>
              <p className="type-specimen__big">Poppins SemiBold</p>
              <p className="lux__intro">Koppen, getallen, knoppen en het woordmerk. Altijd 600, nooit vetter.</p>
            </div>
            <div>
              <p className="type-specimen__body">Poppins Regular voor lopende tekst, tabellen en formulieren.</p>
              <p className="lux__intro">Vormen: hoeken van 4 px, geen schaduwen, haarlijnen van 1 px. Prijzen altijd excl. btw.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head"><h2>Toon en principes</h2></div>
          <div className="rules">
            <div><h3>Zakelijk en concreet</h3><p>We schrijven voor installateurs, facilitair managers en inkopers. Getallen boven bijvoeglijke naamwoorden.</p></div>
            <div><h3>Eerlijk over eigendom</h3><p>Lampenwijzer is van Lampgoedkoop Pro en zegt dat. Eigen producten zijn herkenbaar als eigen producten.</p></div>
            <div><h3>Eigen gezicht binnen de familie</h3><p>Letter, kleuren en knoppen delen we met Lampgoedkoop Pro. Lampenwijzer is een kennisplatform, geen webshop: één witte kop zonder menubalk, een oranje lichtlijn bovenaan, het plattegrondraster in de kop, een korte oranje streep boven sectiekoppen en artikelen als redactionele lijst.</p></div>
            <div><h3>Laten zien, niet beweren</h3><p>Calculators, tabellen en metingen in plaats van claims. Beste alleen met een onderbouwde vergelijking.</p></div>
            <div><h3>Eén hoofdactie</h3><p>Oranje markeert de belangrijkste actie op een scherm, zoals het lichtplan of een offerte. Productacties zijn blauw.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
