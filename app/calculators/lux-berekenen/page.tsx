import type { Metadata } from "next";
import Link from "next/link";
import { CalcPage, CalcTable } from "@/components/CalcPage";
import { LuxCalc } from "@/components/LightCalcs";
import { roomType } from "@/lib/lichtplan/norms";
import { luxCalc, type LuxInput } from "@/lib/lightmath";
import { pageMeta } from "@/lib/seo";

const URL = "/calculators/lux-berekenen/";
const DESC = "Bereken hoeveel lumen en hoeveel armaturen uw bedrijfsruimte nodig heeft. Kies de ruimte, vul de maten in en zie direct de lux volgens de norm.";
export const metadata: Metadata = pageMeta(URL, { title: "Lux berekenen: hoeveel lumen heeft uw ruimte nodig?", description: DESC });

const nl = (v: number, d = 0) => v.toLocaleString("nl-NL", { maximumFractionDigits: d });
const EX: LuxInput[] = [
  { type: "kantoor", length: 12, width: 8, height: 2.7, lumen: 4000 },
  { type: "klaslokaal", length: 9, width: 7, height: 3, lumen: 4000 },
  { type: "winkel", length: 15, width: 10, height: 3, lumen: 4000 },
  { type: "werkplaats", length: 15, width: 10, height: 4.5, lumen: 5760 },
  { type: "opslag", length: 40, width: 25, height: 7, lumen: 15000 },
  { type: "productiehal", length: 50, width: 30, height: 8, lumen: 15000 },
];
const ROWS = EX.map((e) => {
  const r = luxCalc(e);
  return [roomType(e.type).label, `${nl(e.length)} × ${nl(e.width)} m, ${nl(e.height, 1)} m hoog`, `${r.target} lux`, `${nl(r.needed / r.area)} lm`, `${nl(r.needed)} lm`, `${r.count} van ${nl(e.lumen)} lm`];
});
const o = luxCalc(EX[0]);

const FAQ: [string, string][] = [
  ["Hoeveel lumen heb ik nodig per m²?", `Meer dan het aantal lux, omdat niet al het licht op het werkvlak komt. Een kantoor van 96 m² met 500 lux vraagt ongeveer ${nl(o.needed / o.area)} lumen per m². In een magazijn met opslag is 150 lux genoeg en ligt het veel lager.`],
  ["Hoe reken ik lumen om naar lux?", "Vermenigvuldig het totaal aantal lumen met de benuttingsfactor en de onderhoudsfactor en deel door de oppervlakte in m². Zonder die correcties geldt: 1 lux is 1 lumen per m²."],
  ["Hoeveel lux heeft een kantoor nodig?", "Volgens NEN-EN 12464-1 is dat 500 lux op het bureau. Voor een gang is 100 lux genoeg en voor een werkplaats rekenen we met 300 lux algemeen en 500 lux op de werkbank."],
  ["Waarom komt er in het lichtplan een ander aantal armaturen uit?", "Deze rekenhulp kijkt alleen naar het gemiddelde. Het lichtplan controleert ook of het licht gelijkmatig verdeeld is en of elke werkplek genoeg krijgt. Daarvoor zijn soms meer armaturen nodig."],
  ["Kan ik lux zelf meten?", "Ja, met een luxmeter op werkhoogte. Meet op meerdere plekken en neem het gemiddelde. Een app op een telefoon geeft alleen een grove indruk."],
];

export default function Page() {
  return (
    <CalcPage
      path={URL}
      name="Lux berekenen"
      description={DESC}
      h1="Lux berekenen voor uw bedrijfsruimte"
      lede="Kies de soort ruimte en vul de maten in. U ziet hoeveel lumen u nodig heeft om aan de norm te voldoen en met hoeveel armaturen dat lukt."
      tool={<LuxCalc />}
      terms={["lux", "lumen", "lumenmethode", "benuttingsfactor", "onderhoudsfactor", "nen-en-12464-1"]}
      faq={FAQ}
    >
      <section className="section section--steel">
        <div className="wrap prose">
          <h2>De formule: van lux naar lumen</h2>
          <p><strong>Lumen = lux × oppervlakte ÷ (benuttingsfactor × onderhoudsfactor)</strong></p>
          <ul>
            <li><strong>Lux</strong> is wat de norm NEN-EN 12464-1 vraagt voor die ruimte.</li>
            <li><strong>Benuttingsfactor</strong> is het deel van het licht dat op het werkvlak komt. Die hangt af van de vorm van de ruimte, de hoogte en de kleur van wanden en plafond.</li>
            <li><strong>Onderhoudsfactor</strong> corrigeert voor vuil en veroudering: 0,8 in schone ruimtes en 0,7 in stoffige hallen.</li>
          </ul>
          <p>
            Voor een kantoor van 12 bij 8 meter wordt dat: 500 × 96 ÷ ({nl(o.uf, 2)} × {nl(o.mf, 1)}) = ongeveer {nl(o.needed)} lumen. Met LED-panelen van 4.000 lumen
            zijn dat {o.count} panelen. De methode staat stap voor stap in <Link href="/artikelen/lichtberekening/">lichtberekening maken</Link>.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Hoeveel lumen per ruimte?</h2>
            <p>Doorgerekend met dezelfde factoren als de rekenhulp. Vanaf 6 meter hoogte rekenen we met smal stralende armaturen.</p>
          </div>
          <CalcTable head={["Ruimte", "Maten", "Norm", "Per m²", "Totaal", "Armaturen"]} rows={ROWS} />
          <p className="lp-small">
            Dit zijn aantallen op basis van het gemiddelde. <Link href="/lichtplan/">Maak een gratis lichtplan</Link> om ook de verdeling en de werkplekken te
            controleren. Wilt u een lamp omrekenen? Gebruik <Link href="/calculators/lumen-naar-watt/">lumen naar watt</Link>.
          </p>
        </div>
      </section>
    </CalcPage>
  );
}
