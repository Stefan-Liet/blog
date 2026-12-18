import type { Metadata } from "next";
import { LichtplanTool } from "@/components/lichtplan/Tool";

export const metadata: Metadata = {
  title: "Gratis lichtplan voor je bedrijfspand",
  description:
    "Upload je plattegrond, teken ruimtes en werkplekken in en ontvang direct een lichtplan volgens NEN-EN 12464-1, met productlijst en offerte van Lampgoedkoop Pro.",
  alternates: { canonical: "/lichtplan/" },
};

const STEPS = [
  ["Upload of teken", "Een plattegrond als JPG of PNG, of teken op een raster. Eén bekende maat is genoeg om op schaal te rekenen."],
  ["Ruimtes en werkplekken", "Per ruimte het gebruik, de plafondhoogte en het soort plafond. Bureaus en werkbanken teken je erbij."],
  ["Lichtplan en offerte", "Aantal en plaats van de armaturen, lux per ruimte en per werkplek, verbruik en een indicatieve offerte."],
];

export default function Page() {
  return (
    <>
      <header className="page-head lp-head">
        <div className="wrap">
          <h1>Gratis lichtplan voor je bedrijfspand</h1>
          <p>
            Teken je ruimtes in en zie hoeveel armaturen je nodig hebt om aan de norm te voldoen. Je ontvangt het plan met
            productlijst en een indicatieve offerte van Lampgoedkoop Pro.
          </p>
          <ol className="lp-how">
            {STEPS.map(([t, d], i) => (
              <li key={t}>
                <span className="lp-how__num">{i + 1}</span>
                <strong>{t}</strong>
                <span>{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </header>
      <section className="section lp-section">
        <div className="wrap">
          <LichtplanTool />
        </div>
      </section>
      <section className="section section--steel">
        <div className="wrap lp-faq">
          <h2>Hoe rekenen we?</h2>
          <div className="prose">
            <p>
              Per ruimte nemen we de verlichtingssterkte die de norm NEN-EN 12464-1 voorschrijft: 500 lux voor kantoorwerk,
              300 lux voor een werkplaats, 150 lux voor opslag. Met de lumenmethode berekenen we hoeveel licht er nodig is,
              rekening houdend met de afmetingen, de montagehoogte, de reflectie van wanden en plafond en de vervuiling over de
              levensduur.
            </p>
            <p>
              De armaturen verdelen we in een regelmatig raster, zodat het licht gelijkmatig valt. Op elke werkplek die je
              intekent controleren we apart of er genoeg licht valt; zo nodig plaatsen we extra armaturen.
            </p>
            <p>
              Het resultaat is een indicatief plan. Een specialist van Lampgoedkoop Pro controleert het en maakt de
              definitieve berekening en offerte, met projectprijzen.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
