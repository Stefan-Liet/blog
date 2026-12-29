"use client";

import Link from "next/link";
import { useId, useState } from "react";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });

type Field = { key: keyof State; label: string; unit: string; step: number; min: number };
type State = { count: number; oldW: number; newW: number; hours: number; price: number; invest: number };

const FIELDS: Field[] = [
  { key: "count", label: "Aantal lampen", unit: "stuks", step: 1, min: 1 },
  { key: "oldW", label: "Huidig vermogen per lamp", unit: "W", step: 1, min: 1 },
  { key: "newW", label: "LED-vermogen per lamp", unit: "W", step: 1, min: 0 },
  { key: "hours", label: "Branduren per jaar", unit: "uur", step: 100, min: 0 },
  { key: "price", label: "Stroomprijs", unit: "€/kWh", step: 0.01, min: 0 },
];
const INVEST: Field = { key: "invest", label: "Investering, inclusief montage", unit: "€", step: 50, min: 0 };

/** Veelvoorkomende vervangingen, met het vermogen van lampen uit het eigen assortiment. */
const PRESETS: { label: string; oldW: number; newW: number }[] = [
  { label: "TL T8 120 cm", oldW: 36, newW: 18 },
  { label: "TL T8 60 cm", oldW: 18, newW: 9 },
  { label: "TL T5 115 cm", oldW: 28, newW: 18 },
  { label: "PL-C 26 W", oldW: 26, newW: 9 },
  { label: "Halogeenspot 50 W", oldW: 50, newW: 5 },
];
const dec = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function Calculator({ compact = false, proUrl }: { compact?: boolean; proUrl: string }) {
  const id = useId();
  const [s, setS] = useState<State>({ count: 100, oldW: 36, newW: 18, hours: 3000, price: 0.25, invest: 2700 });

  const oldKwh = (s.count * s.oldW * s.hours) / 1000;
  const newKwh = (s.count * s.newW * s.hours) / 1000;
  const savedKwh = Math.max(0, oldKwh - newKwh);
  const perYear = savedKwh * s.price;
  const payback = perYear > 0 && s.invest > 0 ? s.invest / perYear : null;
  const fields = compact ? FIELDS : [...FIELDS, INVEST];

  return (
    <form className={`calc${compact ? " calc--compact" : ""}`} onSubmit={(e) => e.preventDefault()} aria-label="LED-besparingscalculator">
      <div className="calc__fields">
        {!compact && (
          <div className="calc__presets" role="group" aria-label="Kies wat u vervangt">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="calc__preset"
                aria-pressed={s.oldW === p.oldW && s.newW === p.newW}
                onClick={() => setS((prev) => ({ ...prev, oldW: p.oldW, newW: p.newW }))}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
        {fields.map((f) => (
          <label key={f.key} className="calc__field" htmlFor={`${id}-${f.key}`}>
            <span className="calc__label">{f.label}</span>
            <span className="calc__input">
              <input
                id={`${id}-${f.key}`}
                type="number"
                inputMode="decimal"
                min={f.min}
                step={f.step}
                value={s[f.key]}
                onChange={(e) => {
                  const v = parseFloat(e.target.value.replace(",", "."));
                  setS((prev) => ({ ...prev, [f.key]: Number.isFinite(v) ? Math.max(f.min, v) : 0 }));
                }}
              />
              <span className="calc__unit">{f.unit}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="calc__result" aria-live="polite">
        <p className="calc__result-label">Besparing per jaar</p>
        <p className="calc__big">{eur.format(perYear)}</p>
        <dl className="calc__rows">
          <div><dt>Verbruik nu</dt><dd>{num.format(oldKwh)} kWh</dd></div>
          <div><dt>Verbruik met LED</dt><dd>{num.format(newKwh)} kWh</dd></div>
          {!compact && <div><dt>Terugverdientijd</dt><dd>{payback == null ? "Vul een investering in" : `${dec.format(payback)} jaar`}</dd></div>}
          <div><dt>Over vijf jaar</dt><dd>{eur.format(perYear * 5)}</dd></div>
        </dl>
        {!compact && (
          <p className="calc__note">
            Vereenvoudigde berekening: zonder verbruik van voorschakelapparaten en zonder lagere onderhoudskosten.
          </p>
        )}
        {!compact && (
          <>
            <p className="calc__note">Weet u nog niet hoeveel armaturen uw pand nodig heeft? Dat rekent het lichtplan uit, met offerte.</p>
            <Link className="btn btn--amber" href="/lichtplan/">Maak gratis een lichtplan</Link>
            <a className="btn btn--ghost" href={proUrl} rel="noopener">Bekijk geschikte LED-vervangers</a>
          </>
        )}
      </div>
    </form>
  );
}
