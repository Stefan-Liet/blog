"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ROOM_TYPES, roomType } from "@/lib/lichtplan/norms";
import { LAMPS, lumenToWatt, luxCalc, wattToLumen } from "@/lib/lightmath";

const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const watt = (v: number) => (v < 20 ? dec : num).format(v);

function NumberField({ label, unit, value, step, onChange }: { label: string; unit: string; value: number; step: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <label className="calc__field" htmlFor={id}>
      <span className="calc__label">{label}</span>
      <span className="calc__input">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={value}
          onChange={(e) => {
            const v = parseFloat(e.target.value.replace(",", "."));
            onChange(Number.isFinite(v) ? Math.max(0, v) : 0);
          }}
        />
        <span className="calc__unit">{unit}</span>
      </span>
    </label>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <label className="calc__field calc__field--wide" htmlFor={id}>
      <span className="calc__label">{label}</span>
      <span className="calc__input">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </span>
    </label>
  );
}

function Presets({ label, items, active, onPick }: { label: string; items: [string, number][]; active: number; onPick: (v: number) => void }) {
  return (
    <div className="calc__presets" role="group" aria-label={label}>
      {items.map(([l, v]) => (
        <button key={l} type="button" className="calc__preset" aria-pressed={active === v} onClick={() => onPick(v)}>{l}</button>
      ))}
    </div>
  );
}

const LUMENS: [string, number][] = [250, 470, 806, 1055, 1521, 3350].map((v) => [`${num.format(v)} lumen`, v]);

export function LumenWattCalc() {
  const [mode, setMode] = useState<"lumen" | "watt">("lumen");
  const [lumen, setLumen] = useState(470);
  const [w, setW] = useState(40);
  const [kind, setKind] = useState("gloei");
  const from = LAMPS.find((l) => l.key === kind) ?? LAMPS[0];
  const lm = mode === "lumen" ? lumen : wattToLumen(w, from);
  const led = lumenToWatt(lm, LAMPS[0]);

  return (
    <form className="calc" onSubmit={(e) => e.preventDefault()} aria-label="Lumen naar watt omrekenen">
      <div className="calc__fields">
        <div className="calc__presets" role="group" aria-label="Wat weet u?">
          <button type="button" className="calc__preset" aria-pressed={mode === "lumen"} onClick={() => setMode("lumen")}>Lumen naar watt</button>
          <button type="button" className="calc__preset" aria-pressed={mode === "watt"} onClick={() => setMode("watt")}>Watt naar lumen</button>
        </div>
        {mode === "lumen" ? (
          <>
            <NumberField label="Lichtstroom" unit="lumen" step={10} value={lumen} onChange={setLumen} />
            <Presets label="Veelgezochte waarden" items={LUMENS} active={lumen} onPick={setLumen} />
          </>
        ) : (
          <>
            <NumberField label="Vermogen" unit="W" step={1} value={w} onChange={setW} />
            <SelectField label="Soort lamp" value={kind} options={LAMPS.map((l) => [l.key, l.label])} onChange={setKind} />
          </>
        )}
      </div>
      <div className="calc__result" aria-live="polite">
        <p className="calc__result-label">{mode === "lumen" ? `${num.format(lm)} lumen met een LED-lamp` : `${dec.format(w)} watt, ${from.label}`}</p>
        <p className="calc__big">{mode === "lumen" ? `± ${watt(led)} W` : `± ${num.format(lm)} lm`}</p>
        <p className="calc__note">Hetzelfde licht met een andere lamp:</p>
        <dl className="calc__rows">
          {LAMPS.filter((l) => l.key !== (mode === "lumen" ? "led" : kind)).map((l) => (
            <div key={l.key}><dt>{l.label}</dt><dd>{watt(lumenToWatt(lm, l))} W</dd></div>
          ))}
        </dl>
        <p className="calc__note">Typische waarden. Het exacte aantal lumen staat op de verpakking of het datablad.</p>
        <Link className="btn btn--amber" href="/lichtplan/">Bereken het licht voor uw hele pand</Link>
      </div>
    </form>
  );
}

const FIXTURE_LUMENS: [string, number][] = [["Downlight 1.620 lm", 1620], ["LED-paneel 4.000 lm", 4000], ["Waterdicht 2 × 120 cm 5.760 lm", 5760], ["High bay 15.000 lm", 15000]];

export function LuxCalc() {
  const [s, setS] = useState({ type: "kantoor", length: 12, width: 8, height: 2.7, lumen: 4000 });
  const set = (patch: Partial<typeof s>) => setS((prev) => ({ ...prev, ...patch }));
  const r = luxCalc(s);
  return (
    <form className="calc" onSubmit={(e) => e.preventDefault()} aria-label="Lux en lumen berekenen voor een ruimte">
      <div className="calc__fields">
        <SelectField label="Soort ruimte" value={s.type} options={ROOM_TYPES.map((t) => [t.key, `${t.label}, ${t.lux} lux`])} onChange={(type) => set({ type, height: roomType(type).defaultCeiling })} />
        <NumberField label="Lengte" unit="m" step={0.5} value={s.length} onChange={(length) => set({ length })} />
        <NumberField label="Breedte" unit="m" step={0.5} value={s.width} onChange={(width) => set({ width })} />
        <NumberField label="Hoogte van de armaturen" unit="m" step={0.1} value={s.height} onChange={(height) => set({ height })} />
        <NumberField label="Lichtstroom per armatuur" unit="lm" step={100} value={s.lumen} onChange={(lumen) => set({ lumen })} />
        <Presets label="Kies een armatuur" items={FIXTURE_LUMENS} active={s.lumen} onPick={(lumen) => set({ lumen })} />
      </div>
      <div className="calc__result" aria-live="polite">
        <p className="calc__result-label">Nodig voor {num.format(r.target)} lux</p>
        <p className="calc__big">{num.format(r.needed)} lumen</p>
        <dl className="calc__rows">
          <div><dt>Aantal armaturen</dt><dd>{num.format(r.count)}</dd></div>
          <div><dt>Verlichtingssterkte met dat aantal</dt><dd>{num.format(r.lux)} lux</dd></div>
          <div><dt>Oppervlakte</dt><dd>{dec.format(r.area)} m²</dd></div>
          <div><dt>Lumen per m²</dt><dd>{r.area > 0 ? num.format(r.needed / r.area) : 0} lm/m²</dd></div>
        </dl>
        <p className="calc__note">Dit is het gemiddelde in een lege ruimte. Of het licht ook gelijkmatig verdeeld is, controleert het lichtplan. Daar kan een hoger aantal uitkomen.</p>
        <Link className="btn btn--amber" href="/lichtplan/">Zie waar de armaturen komen</Link>
      </div>
    </form>
  );
}
