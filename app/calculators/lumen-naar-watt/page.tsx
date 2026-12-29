import type { Metadata } from "next";
import Link from "next/link";
import { CalcPage, CalcTable } from "@/components/CalcPage";
import { LumenWattCalc } from "@/components/LightCalcs";
import { BULB, LAMPS, lumenToWatt } from "@/lib/lightmath";
import { pageMeta } from "@/lib/seo";

const URL = "/calculators/lumen-naar-watt/";
const DESC = "Reken lumen om naar watt, of watt naar lumen, voor LED, TL, halogeen en gloeilamp. Met tabel: 470 lumen is ongeveer 5 watt LED of 40 watt gloeilamp.";
export const metadata: Metadata = pageMeta(URL, { title: "Lumen naar watt omrekenen: calculator en tabel", description: DESC });

const nl = (v: number) => v.toLocaleString("nl-NL", { maximumFractionDigits: v < 20 ? 1 : 0 });
const lamp = (key: string) => LAMPS.find((l) => l.key === key)!;
const ROWS = BULB.map(([lm, w]) => [`${nl(lm)} lumen`, `${nl(lumenToWatt(lm, lamp("led")))} W`, `${nl(lumenToWatt(lm, lamp("spaar")))} W`, `${nl(lumenToWatt(lm, lamp("halogeen")))} W`, `${w} W`]);

const PRO = [
  ["TL-buis T8 60 cm, 18 W", "1.350 lm", "LED-buis 9 W, 990 of 1.440 lm"],
  ["TL-buis T8 120 cm, 36 W", "3.350 lm", "LED-buis 18 W, 1.980 of 2.880 lm"],
  ["TL-buis T8 150 cm, 58 W", "5.200 lm", "Vaak een nieuw armatuur, zie de uitleg over 150 cm"],
  ["PL-C 26 W", "1.800 lm", "LED PL-C 9 W, 1.000 lm"],
];

const FAQ: [string, string][] = [
  ["470 lumen is hoeveel watt?", "Met een LED-lamp ongeveer 5 watt, met een gloeilamp 40 watt. Een spaarlamp heeft voor 470 lumen ongeveer 8 watt nodig."],
  ["806 lumen is hoeveel watt?", "Ongeveer 9 watt met een LED-lamp. Dat is evenveel licht als een gloeilamp van 60 watt."],
  ["Hoeveel lumen is 1 watt?", "Dat verschilt per lamp. Een gloeilamp geeft ongeveer 12 lumen per watt, een LED-lamp of LED-spot rond de 90 en een zuinige LED TL-buis ongeveer 160 lumen per watt."],
  ["Kan ik watt en lumen precies omrekenen?", "Alleen als u de lumen per watt van de lamp kent. Watt is het stroomverbruik, lumen de hoeveelheid licht. Vergelijk lampen daarom op lumen en kijk daarna welke het minste watt gebruikt."],
  ["Hoeveel lumen heb ik nodig in mijn bedrijfsruimte?", "Vermenigvuldig het aantal vierkante meters met de lux die de norm vraagt en corrigeer voor lichtverlies. Een kantoor vraagt 500 lux. De rekenhulp lux berekenen doet dat voor u, en het gratis lichtplan laat ook zien waar de armaturen komen."],
];

export default function Page() {
  return (
    <CalcPage
      path={URL}
      name="Lumen naar watt"
      description={DESC}
      h1="Lumen naar watt omrekenen"
      lede="Vul het aantal lumen in en zie hoeveel watt daar per soort lamp bij hoort. Andersom kan ook: van watt naar lumen."
      tool={<LumenWattCalc />}
      terms={["lumen", "lichtrendement", "lux"]}
      faq={FAQ}
    >
      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Tabel: lumen naar watt</h2>
            <p>De gloeilampwaarden komen uit EU-verordening 244/2009. Voor de andere lampen rekenen we met een typisch rendement.</p>
          </div>
          <CalcTable head={["Lichtstroom", "LED-lamp", "Spaarlamp", "Halogeen", "Gloeilamp"]} rows={ROWS} />
        </div>
      </section>
      <section className="section">
        <div className="wrap prose">
          <h2>Zo rekent u lumen om naar watt</h2>
          <p><strong>Watt = lumen ÷ lumen per watt</strong></p>
          <p>
            Een LED-spot van 90 lumen per watt heeft voor 470 lumen dus 470 ÷ 90 = 5,2 watt nodig. Hoe hoger het aantal lumen per watt, hoe minder
            stroom u verbruikt voor hetzelfde licht. Wat een goede waarde is, leest u in <Link href="/artikelen/lumen-per-watt/">lumen per watt</Link>.
          </p>
          <p>
            Watt zegt bij LED dus weinig over hoeveel licht u krijgt. Twee LED-buizen van 18 watt kunnen 1.980 en 2.880 lumen geven: een verschil van 45%
            bij hetzelfde verbruik.
          </p>
        </div>
      </section>
      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Zakelijke lampen: van TL en PL naar LED</h2>
            <p>De lichtstroom van de oude lamp is een typische waarde van fabrikanten.</p>
          </div>
          <CalcTable head={["Oude lamp", "Lichtstroom", "LED-vervanger uit ons assortiment"]} rows={PRO} />
          <p className="lp-small">
            Een LED-buis straalt vooral naar beneden. Daardoor is het verschil op het werkvlak meestal kleiner dan het verschil in lumen. Zoekt u de juiste buis? Gebruik de{" "}
            <Link href="/tl-naar-led/">TL naar LED keuzehulp</Link>. Voor 58 watt leest u <Link href="/artikelen/led-tl-buis-150-cm/">LED TL-buis 150 cm</Link>.
          </p>
          <p className="lp-small">
            Wilt u weten hoeveel lumen een ruimte nodig heeft? <Link href="/calculators/lux-berekenen/">Bereken eerst de lux</Link> of{" "}
            <Link href="/lichtplan/">maak direct een gratis lichtplan</Link> voor uw pand.
          </p>
        </div>
      </section>
    </CalcPage>
  );
}
