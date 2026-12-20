"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ROOM_TYPES, roomType } from "@/lib/lichtplan/norms";
import { type Ballast, type Route, type RouteKey, type TlInput, TL_TYPES, advise, tlType } from "@/lib/tl";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const ROOMS = ROOM_TYPES;

const LAMP_FOR_PLAN: Record<string, string> = {
  "T8-60": "T8-60", "T8-120": "T8-120", "T8-150": "T8-150", "T5-55": "T5-55", "T5-85": "T5-85", "T5-115": "T5-115", "T5-145": "T5-145",
};

type Unlocked = { planUrl: string | null; mailed: boolean };

export function TlAdvies() {
  const id = useId();
  const [s, setS] = useState<TlInput>({
    tl: "T8-120",
    ballast: "onbekend",
    fixtures: 40,
    perFixture: 2,
    room: "opslag",
    hours: roomType("opslag").hours,
    condition: "goed",
    env: "droog",
    waterproof: false,
    kelvin: 4000,
    kwhPrice: 0.25,
    labour: 0,
  });
  const [hoursTouched, setHoursTouched] = useState(false);
  const [open, setOpen] = useState<RouteKey | null>(null);
  const [sent, setSent] = useState<Unlocked | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const a = useMemo(() => advise(s), [s]);
  const t = tlType(s.tl);
  const rec = a.routes.find((r) => r.key === a.recommended) ?? null;

  const setNum = (k: "fixtures" | "perFixture" | "hours" | "kwhPrice" | "labour", max: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value.replace(",", "."));
    if (k === "hours") setHoursTouched(true);
    setS((p) => ({ ...p, [k]: Number.isFinite(v) ? Math.min(max, Math.max(0, k === "perFixture" ? Math.round(v) : v)) : 0 }));
  };
  const setSel = <K extends keyof TlInput>(k: K) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    const raw = e.target.value;
    setS((p) => {
      const next = { ...p, [k]: (k === "kelvin" ? Number(raw) : k === "waterproof" ? raw === "ja" : raw) as TlInput[K] };
      if (k === "room" && !hoursTouched) next.hours = roomType(raw).hours;
      return next;
    });
  };

  const numField = (k: "fixtures" | "perFixture" | "hours" | "kwhPrice" | "labour", label: string, unit: string, step: number, max: number, hint?: string) => (
    <label className="calc__field" htmlFor={`${id}-${k}`}>
      <span className="calc__label">{label}</span>
      <span className="calc__input">
        <input id={`${id}-${k}`} type="number" inputMode="decimal" min={0} max={max} step={step} value={s[k]} onChange={setNum(k, max)} />
        <span className="calc__unit">{unit}</span>
      </span>
      {hint && <span className="tl__hint">{hint}</span>}
    </label>
  );
  const select = (k: keyof TlInput, label: string, options: [string, string][], value: string, hint?: string) => (
    <label className="calc__field" htmlFor={`${id}-${k}`}>
      <span className="calc__label">{label}</span>
      <span className="calc__input">
        <select id={`${id}-${k}`} value={value} onChange={setSel(k)}>
          {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </span>
      {hint && <span className="tl__hint">{hint}</span>}
    </label>
  );

  const summary = () => {
    const lines = [
      `TL-naar-LED-keuzehulp`,
      `Huidig: ${s.fixtures} armaturen × ${s.perFixture} × ${t.label}${t.family === "T8" ? `, voorschakelapparaat: ${s.ballast === "em" ? "starter (EM)" : s.ballast === "hf" ? "HF" : "onbekend"}` : ""}`,
      `Ruimte: ${roomType(s.room).label}, ${num.format(s.hours)} branduren, armaturen ${s.condition}, ${s.env}${s.env === "vochtig" ? (s.waterproof ? " (armaturen waterdicht)" : " (armaturen niet waterdicht)") : ""}, ${s.kelvin} K`,
      `Advies: ${rec ? rec.title : "lichtplan op maat"}`,
      ...a.routes.map((r) => `- ${r.title}: ${r.product?.name ?? "-"}, ${num.format(r.qty)} st, besparing ${eur.format(r.saving)}/jaar, investering ${eur.format(r.invest)} excl. btw${r.payback != null ? `, terugverdientijd ${dec1.format(r.payback)} jaar` : ""}`),
    ];
    return lines.join("\n");
  };

  const submit = async (form: HTMLFormElement) => {
    const f = new FormData(form);
    const area = parseFloat(String(f.get("area") ?? "").replace(",", "."));
    const lamp = LAMP_FOR_PLAN[s.tl];
    const wantsNew = a.recommended === "armatuur" || !lamp;
    if (wantsNew && !(area > 0)) {
      setErr("Vul de oppervlakte van de ruimte in, dan kunnen we de armaturen voor u doorrekenen.");
      return;
    }
    const side = Math.sqrt(area > 0 ? area : 100);
    const rt = roomType(s.room);
    const room = wantsNew
      ? {
          id: "r1", name: rt.label, type: s.room, x: 0, y: 0, w: side, h: side, ceilingHeight: rt.defaultCeiling,
          ceilingType: ["kantoor", "vergaderruimte", "klaslokaal", "receptie"].includes(s.room) ? "systeemplafond" : "beton",
          environment: s.env === "vochtig" ? "vochtig" : "normaal", preference: "auto", mode: "nieuw",
        }
      : {
          id: "r1", name: rt.label, type: s.room, x: 0, y: 0, w: side, h: side, ceilingHeight: rt.defaultCeiling, ceilingType: "beton",
          environment: s.env === "vochtig" ? "vochtig" : "normaal", preference: "auto", mode: "ombouwen",
          retrofit: { lamp, count: s.fixtures, perFixture: s.perFixture },
        };
    const notes = [String(f.get("notes") ?? "").trim(), summary()].filter(Boolean).join("\n\n");
    const lead = {
      name: f.get("name"), company: f.get("company"), email: f.get("email"), phone: f.get("phone"), notes,
      privacy: f.get("privacy") === "on", marketing: f.get("marketing") === "on",
    };
    const input = {
      version: 1,
      canvas: { width: Math.ceil(side) + 2, height: Math.ceil(side) + 2 },
      background: null,
      settings: { kwhPrice: s.kwhPrice, kelvin: s.kelvin, current: t.family === "T8" ? "tl-t8" : "tl-t5" },
      rooms: [room],
      workstations: [],
    };
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/lichtplan/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, input, website: String(f.get("website") ?? "") }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Er ging iets mis.");
      setSent({ planUrl: json.planUrl ?? null, mailed: !!json.mailed });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setBusy(false);
    }
  };

  const needsArea = a.recommended === "armatuur" || !LAMP_FOR_PLAN[s.tl];

  return (
    <div className="tl">
      <form className="calc ebp tl__form" onSubmit={(e) => e.preventDefault()} aria-label="TL naar LED keuzehulp">
        <div>
          <h3 className="ebp__step">1. Welke TL-buis heeft u?</h3>
          <div className="calc__fields">
            {select("tl", "Type en lengte", TL_TYPES.map((x) => [x.key, x.label]), s.tl, "T8 is 26 mm dik (fitting G13), T5 is 16 mm (fitting G5). Het vermogen staat op de buis.")}
            {t.family === "T8"
              ? select("ballast", "Zit er een starter in het armatuur?", [["onbekend", "Weet ik niet"], ["em", "Ja, met starter (EM)"], ["hf", "Nee, geen starter (HF)"]], s.ballast, "Een starter is een klein rond dopje naast de buis of in de fitting.")
              : <p className="tl__info">T5-buizen werken altijd op een elektronisch voorschakelapparaat (HF).</p>}
            {numField("fixtures", "Aantal armaturen", "stuks", 1, 5000)}
            {numField("perFixture", "Buizen per armatuur", "stuks", 1, 4)}
          </div>
          <h3 className="ebp__step">2. Waar hangen ze?</h3>
          <div className="calc__fields">
            {select("room", "Soort ruimte", ROOMS.map((r) => [r.key, r.label]), s.room)}
            {numField("hours", "Branduren per jaar", "uur", 100, 8760, hoursTouched ? undefined : "Standaardwaarde voor deze ruimte; pas aan als u het weet.")}
            {select("condition", "Staat van de armaturen", [["goed", "Goed: schoon, heel, niet vergeeld"], ["verouderd", "Verouderd: vergeeld, beschadigd of storingen"]], s.condition)}
            {select("env", "Omgeving", [["droog", "Droog en schoon"], ["vochtig", "Vochtig, stoffig of buiten overdekt"]], s.env)}
            {s.env === "vochtig" && select("waterproof", "Zijn de huidige armaturen waterdicht (IP65)?", [["nee", "Nee of weet ik niet"], ["ja", "Ja"]], s.waterproof ? "ja" : "nee")}
            {select("kelvin", "Lichtkleur", [["3000", "3000 K warm wit"], ["4000", "4000 K neutraal wit"], ["6500", "6500 K daglicht"]], String(s.kelvin))}
          </div>
          <h3 className="ebp__step">3. Kosten</h3>
          <div className="calc__fields">
            {numField("kwhPrice", "Stroomprijs excl. btw", "€/kWh", 0.01, 2)}
            {numField("labour", "Montage per armatuur (optioneel)", "€", 1, 500, "Laat op 0 als u de montage niet wilt meerekenen.")}
          </div>
        </div>

        <div className="calc__result ebp__result" aria-live="polite">
          <p className="calc__result-label">Ons advies</p>
          <p className="ebp__verdict is-yes">{rec ? rec.title : "Lichtplan op maat"}</p>
          {a.reasons.map((r) => <p key={r} className="calc__note tl__reason">{r}</p>)}
          {a.noRoute && <p className="calc__note">Voor deze combinatie hebben we geen standaardoplossing. Vraag hieronder een voorstel op maat aan.</p>}
          {rec && (
            <dl className="calc__rows tl__rows">
              <div><dt>Verbruik nu</dt><dd>{num.format(a.oldKwh)} kWh · {eur.format(a.oldCost)}</dd></div>
              <div><dt>Met LED</dt><dd>{num.format(rec.kwh)} kWh · {eur.format(rec.cost)}</dd></div>
              <div><dt>Besparing per jaar</dt><dd>{eur.format(rec.saving)}</dd></div>
              <div><dt>Investering excl. btw</dt><dd>{eur.format(rec.invest)}{rec.estimated ? " (indicatief)" : ""}</dd></div>
              <div><dt>Terugverdientijd</dt><dd>{rec.payback != null ? `${dec1.format(rec.payback)} jaar` : "–"}</dd></div>
            </dl>
          )}
          {a.notes.map((n) => <p key={n} className="calc__note">{n}</p>)}
          <div className="ebp__actions">
            <a className="btn btn--primary" href="#tl-offerte">Vraag een offerte aan</a>
            <Link className="btn btn--ghost" href="/lichtplan/">Maak een volledig lichtplan</Link>
          </div>
        </div>
      </form>

      {a.routes.length > 0 && (
        <section className="tl__routes" aria-labelledby={`${id}-routes`}>
          <h2 id={`${id}-routes`}>Alle routes naast elkaar</h2>
          <p className="lp-muted">
            Voor {num.format(s.fixtures)} armaturen met {s.perFixture} × {t.label}. Huidig systeemvermogen {dec1.format(a.oldWattPerFixture)} W per armatuur.
          </p>
          <div className="tl__grid">
            {a.routes.map((r) => <RouteCard key={r.key} r={r} best={r.key === a.recommended} open={open === r.key} onToggle={() => setOpen(open === r.key ? null : r.key)} />)}
          </div>
          <p className="lp-small lp-muted">
            Prijzen excl. btw, afgeleid van de webshopprijzen{s.labour > 0 ? "" : ", zonder montage"}. Bij een ledbuis op een bestaand voorschakelapparaat rekenen we 10% extra verlies in dat apparaat.
            Het huidige verbruik is een typische waarde voor buis plus voorschakelapparaat. Lichtstroom TL: typische waarde voor kleur 840 volgens fabrikantgegevens.
          </p>
        </section>
      )}

      <section id="tl-offerte" className="tl__lead">
        {sent ? (
          <div className="lp-lead">
            <h3>Bedankt, uw aanvraag is binnen</h3>
            <p>Een specialist van Lampgoedkoop Pro controleert het advies en stuurt u binnen één werkdag een offerte{sent.mailed ? "; een kopie staat in uw mailbox" : ""}.</p>
            {sent.planUrl && <p><a href={sent.planUrl}>Bekijk uw plan en productlijst</a></p>}
          </div>
        ) : (
          <form
            className="lp-lead"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(e.currentTarget);
            }}
          >
            <h3>Offerte voor deze overstap</h3>
            <p className="lp-small">We sturen u de productlijst bij dit advies, met staffelprijzen en levertijd. Vrijblijvend.</p>
            <label>Naam <input name="name" required autoComplete="name" /></label>
            <label>Bedrijfsnaam <input name="company" required autoComplete="organization" /></label>
            <label>Zakelijk e-mailadres <input name="email" type="email" required autoComplete="email" /></label>
            <label>Telefoon <span className="lp-muted">(optioneel)</span> <input name="phone" type="tel" autoComplete="tel" /></label>
            <label>
              Oppervlakte van de ruimte {needsArea ? "" : <span className="lp-muted">(optioneel)</span>}
              <input name="area" type="number" inputMode="decimal" min={1} max={100000} step={1} required={needsArea} placeholder="m²" />
            </label>
            <label>Opmerkingen <span className="lp-muted">(optioneel)</span> <textarea name="notes" rows={3} placeholder="Bijvoorbeeld: merk van het voorschakelapparaat, gewenste leverdatum" /></label>
            <label className="lp-hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
            <label className="lp-check"><input type="checkbox" name="privacy" required /> <span>Ik ga akkoord met de <Link href="/privacy/" target="_blank">privacyverklaring</Link>. Lampgoedkoop Pro gebruikt mijn gegevens om de offerte te maken en op te volgen.</span></label>
            <label className="lp-check"><input type="checkbox" name="marketing" /> <span>Stuur mij af en toe verlichtingstips en aanbiedingen.</span></label>
            <button className="btn btn--amber" type="submit" disabled={busy}>{busy ? "Versturen…" : "Vraag offerte aan"}</button>
            {err && <p className="lp-error" role="alert">{err}</p>}
          </form>
        )}
      </section>
    </div>
  );
}

function RouteCard({ r, best, open, onToggle }: { r: Route; best: boolean; open: boolean; onToggle: () => void }) {
  return (
    <article className={`tl__card${best ? " is-best" : ""}`}>
      {best && <p className="tl__badge">Ons advies</p>}
      <h3>{r.title}</h3>
      {r.product && (
        <p className="tl__product">
          {r.product.url ? <a href={r.product.url} rel="noopener">{r.product.name}</a> : r.product.name}
          <span className="lp-muted"> · {r.product.watt} W · {num.format(r.product.lumen)} lm{r.product.onRequest ? " · op aanvraag" : r.product.inStock ? "" : " · niet op voorraad"}</span>
        </p>
      )}
      <dl className="tl__facts">
        <div><dt>Aantal</dt><dd>{num.format(r.qty)}</dd></div>
        <div><dt>Vermogen per armatuur</dt><dd>{dec1.format(r.wattPerFixture)} W</dd></div>
        <div><dt>Besparing per jaar</dt><dd>{eur.format(r.saving)}</dd></div>
        <div><dt>Investering excl. btw</dt><dd>{eur.format(r.invest)}{r.estimated ? "*" : ""}</dd></div>
        <div><dt>Terugverdientijd</dt><dd>{r.payback != null ? `${dec1.format(r.payback)} jaar` : "–"}</dd></div>
        <div><dt>Licht t.o.v. TL</dt><dd>{Math.round(r.lumenRatio * 100)}%</dd></div>
      </dl>
      {r.estimated && <p className="lp-small lp-muted">* Indicatieve prijs; dit product leveren we op aanvraag.</p>}
      <button type="button" className="tl__more" aria-expanded={open} onClick={onToggle}>{open ? "Minder" : "Stappen, voor- en nadelen"}</button>
      {open && (
        <div className="tl__detail">
          <h4>Zo werkt het</h4>
          <ol>{r.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          <h4>Voordelen</h4>
          <ul className="tl__pros">{r.pros.map((x) => <li key={x}>{x}</li>)}</ul>
          <h4>Let op</h4>
          <ul className="tl__cons">{r.cons.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
    </article>
  );
}
