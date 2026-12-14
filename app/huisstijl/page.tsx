import type { Metadata } from "next";
import { Logo, Mark } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Huisstijl en logo",
  description: "Het logo, de kleuren en de typografie van Lampenwijzer.",
  robots: { index: false },
};

const COLORS = [
  { cls: "chip-ink", name: "Nachtblauw", hex: "#0E2330", use: "Tekst, de L van het logo, donkere vlakken" },
  { cls: "chip-paper", name: "Papier", hex: "#F6F3EC", use: "Achtergrond" },
  { cls: "chip-amber", name: "Merkoranje", hex: "#ED9204", use: "Woordmerk, lichtbundel, accenten, knoppen op donker" },
  { cls: "chip-amber-ink", name: "Amber donker", hex: "#8A4F00", use: "Links en accenttekst op papier" },
  { cls: "chip-ink2", name: "Staalblauw", hex: "#1F3A4D", use: "Tweede donker vlak, hover" },
  { cls: "chip-steel", name: "Steen", hex: "#EBE6DA", use: "Rustige achtergrondband" },
  { cls: "chip-soft", name: "Gloed", hex: "#FBE6BF", use: "Markering, uitkomstvlakken" },
  { cls: "chip-muted", name: "Leisteen", hex: "#4C5A67", use: "Secundaire tekst" },
];

export default function Page() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Huisstijl Lampenwijzer</h1>
          <p>Een L met een lamp in de hoek: het licht valt waar het nodig is.</p>
        </div>
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section__head"><h2>Logo</h2><p>Gebruik het logo op papier of nachtblauw. Houd rondom minimaal de dikte van de L vrij.</p></div>
          <div className="brand-grid">
            <div className="brand-tile brand-tile--paper"><Logo size={56} /></div>
            <div className="brand-tile brand-tile--ink"><Logo size={56} tone="inverse" /></div>
            <div className="brand-tile brand-tile--paper"><Mark size={120} /></div>
          </div>
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head"><h2>Kleur</h2><p>Nachtblauw en papier dragen de pagina. Amber is het licht: spaarzaam, op één plek per scherm.</p></div>
          <div className="swatches">
            {COLORS.map((c) => (
              <div key={c.hex} className="swatch">
                <div className={`swatch__chip ${c.cls}`} />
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
              <p className="type-specimen__big">Archivo Extra Bold</p>
              <p className="lux__intro">Koppen en grote getallen. Stevig en technisch, zonder koud te worden.</p>
            </div>
            <div>
              <p className="type-specimen__body">Public Sans voor lopende tekst, tabellen en formulieren. Rustig, goed leesbaar op kleine formaten en met cijfers die netjes onder elkaar staan.</p>
              <p className="lux__intro">Het woordmerk is gezet in Outfit Bold. Gebruik die letter alleen in het logo.</p>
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
            <div><h3>Laten zien, niet beweren</h3><p>Calculators, tabellen en metingen in plaats van claims. Beste alleen met een onderbouwde vergelijking.</p></div>
            <div><h3>Eén lichtsignaal</h3><p>Oranje markeert wat ertoe doet: de uitkomst, de primaire actie, het woordmerk. Nooit als decoratie.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
