"use client";

import Link from "next/link";
import { useId, useState } from "react";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Erkende maatregelen voor binnenverlichting (RVO, EML) met de branduren waarboven ze gelden. */
const SYSTEMS = [
  { key: "tl8", label: "TL-buizen T8 of T12", eff: 48, code: "GF2", measure: "Vervang TL8-buizen door ledbuizen", hours: 1600 },
  { key: "tl5", label: "TL-buizen T5", eff: 65, code: "GF3", measure: "Vervang TL5-fluorescentiebuizen door ledbuizen", hours: 6100 },
  { key: "halogeen", label: "Gloei-, halogeen- of spaarlampen", eff: 12, code: "GF4", measure: "Vervang gloei-, halogeen- en spaarlampen door ledlampen", hours: 600 },
  { key: "gas", label: "Gasontladingslampen (HPI, SON, metaalhalide)", eff: 50, code: "GF5", measure: "Vervang gasontladingslampen door ledlampen", hours: 1000 },
  { key: "led", label: "Al LED", eff: null, code: "", measure: "", hours: 0 },
] as const;

/** Uitgangspunt voor een actueel LED-armatuur; alleen voor de schatting van het nieuwe vermogen. */
const LED_EFF = 130;

type State = {
  kwh: number;
  gas: number;
  system: (typeof SYSTEMS)[number]["key"];
  count: number;
  watt: number;
  hours: number;
  price: number;
  invest: number;
};

export function EbpCheck() {
  const id = useId();
  const [s, setS] = useState<State>({ kwh: 80000, gas: 15000, system: "tl8", count: 120, watt: 58, hours: 2500, price: 0.25, invest: 0 });
  const set = (k: keyof State) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const raw = e.target.value;
    if (k === "system") return setS((p) => ({ ...p, system: raw as State["system"] }));
    const v = parseFloat(raw.replace(",", "."));
    setS((p) => ({ ...p, [k]: Number.isFinite(v) ? Math.max(0, v) : 0 }));
  };

  const sys = SYSTEMS.find((x) => x.key === s.system)!;
  const plicht = s.kwh >= 50000 || s.gas >= 25000;
  const onderzoek = s.kwh > 10000000 || s.gas > 170000;
  const oldKwh = (s.count * s.watt * s.hours) / 1000;
  const newW = sys.eff ? (s.watt * sys.eff) / LED_EFF : s.watt;
  const newKwh = (s.count * newW * s.hours) / 1000;
  const saved = Math.max(0, oldKwh - newKwh);
  const perYear = saved * s.price;
  const payback = s.invest > 0 && perYear > 0 ? (s.invest * s.count) / perYear : null;
  const emlApplies = sys.eff != null && s.hours > sys.hours;

  const field = (k: keyof State, label: string, unit: string, step = 1) => (
    <label className="calc__field" htmlFor={`${id}-${k}`}>
      <span className="calc__label">{label}</span>
      <span className="calc__input">
        <input id={`${id}-${k}`} type="number" inputMode="decimal" min={0} step={step} value={s[k] as number} onChange={set(k)} />
        <span className="calc__unit">{unit}</span>
      </span>
    </label>
  );

  return (
    <form className="calc ebp" onSubmit={(e) => e.preventDefault()} aria-label="Check energiebesparingsplicht">
      <div>
        <h3 className="ebp__step">1. Uw verbruik per locatie</h3>
        <div className="calc__fields">
          {field("kwh", "Elektriciteit per jaar", "kWh", 1000)}
          {field("gas", "Aardgas(equivalent) per jaar", "m³", 1000)}
        </div>
        <h3 className="ebp__step">2. Uw huidige verlichting</h3>
        <div className="calc__fields">
          <label className="calc__field" htmlFor={`${id}-system`}>
            <span className="calc__label">Soort verlichting</span>
            <span className="calc__input">
              <select id={`${id}-system`} value={s.system} onChange={set("system")}>
                {SYSTEMS.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
              </select>
            </span>
          </label>
          {field("count", "Aantal lampen of armaturen", "stuks")}
          {field("watt", "Vermogen per stuk (incl. voorschakelapparaat)", "W")}
          {field("hours", "Branduren per jaar", "uur", 100)}
          {field("price", "Stroomprijs excl. btw", "€/kWh", 0.01)}
          {field("invest", "Uw prijs per stuk LED excl. btw (optioneel)", "€", 1)}
        </div>
      </div>

      <div className="calc__result ebp__result" aria-live="polite">
        <p className="calc__result-label">Uitkomst</p>
        <p className={`ebp__verdict${plicht ? " is-yes" : ""}`}>
          {plicht ? "U valt onder de energie\u00ADbesparingsplicht" : "U valt waarschijnlijk niet onder de energie\u00ADbesparingsplicht"}
        </p>
        <p className="calc__note">
          {plicht
            ? "Uw verbruik ligt op of boven 50.000 kWh of 25.000 m³ aardgasequivalent per jaar. U moet alle maatregelen nemen die zich binnen vijf jaar terugverdienen en vóór 1 december 2027 rapporteren (informatieplicht)."
            : "Uw verbruik ligt onder beide grenzen (50.000 kWh en 25.000 m³ aardgasequivalent). Let op: de grens geldt per locatie, en het verbruik kan in een ander jaar hoger uitvallen."}
          {onderzoek && " Uw verbruik ligt boven de grens van de onderzoeksplicht; voor bepaalde sectoren geldt dan een energiebesparingsonderzoek in plaats van de maatregelenlijst."}
        </p>
        {sys.eff != null && (
          <p className="calc__note">
            <strong>{sys.code} · {sys.measure}.</strong>{" "}
            {emlApplies
              ? `Deze erkende maatregel geldt bij meer dan ${num.format(sys.hours)} branduren per jaar, en dat haalt u.`
              : `Deze erkende maatregel geldt vanaf ${num.format(sys.hours)} branduren per jaar; met ${num.format(s.hours)} uur blijft u daar nu onder. Andere maatregelen, zoals een regeling op de verlichting (GF1), kunnen wel gelden.`}
          </p>
        )}
        <dl className="calc__rows">
          <div><dt>Verbruik verlichting nu</dt><dd>{num.format(oldKwh)} kWh</dd></div>
          <div><dt>Met LED (geschat)</dt><dd>{num.format(newKwh)} kWh</dd></div>
          <div><dt>Besparing per jaar</dt><dd>{eur.format(perYear)}</dd></div>
          {payback != null && <div><dt>Terugverdientijd materiaal</dt><dd>{dec1.format(payback)} jaar</dd></div>}
        </dl>
        <p className="calc__note">
          Schatting met LED van {LED_EFF} lm/W bij gelijke lichtopbrengst, zonder installatiekosten. De wettelijke toets gebruikt vaste energieprijzen uit de Omgevingsregeling.
        </p>
        <div className="ebp__actions">
          <Link className="btn btn--primary" href="/lichtplan/">Maak een lichtplan met besparing</Link>
          <Link className="btn btn--ghost" href="/whitepaper/">Download de checklist</Link>
        </div>
      </div>
    </form>
  );
}
