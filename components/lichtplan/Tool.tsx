"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { calculate, inside } from "@/lib/lichtplan/calc";
import { kindImage } from "@/lib/lichtplan/images";
import { CEILING_LABELS, CURRENT_SYSTEMS, KIND_LABELS, RAIL_COLORS, RAIL_SPOTS, RETROFIT_LABELS, ROOM_TYPES, roomType } from "@/lib/lichtplan/norms";
import type { FixtureKind, RailStyle, ObjectKind, Plan, PlanObject, ProjectInput, Room, Workstation } from "@/lib/lichtplan/types";
import { type Mode, PlanCanvas, type RoomDefaults, newRoom } from "./PlanCanvas";
import { EbpNote, PlanDocument, PlanTotals, RoomSummary } from "./PlanReport";

type Step = "start" | "schaal" | "tekenen" | "resultaat";
type Bg = { url: string; widthPx: number; heightPx: number };

const STORAGE = "lampenwijzer-lichtplan-v1";
const emptyInput = (width = 30, height = 20): ProjectInput => ({
  version: 1,
  canvas: { width, height },
  background: null,
  settings: { kwhPrice: 0.25, kelvin: 4000 },
  rooms: [],
  workstations: [],
});

const nf = (v: string) => {
  const x = parseFloat(v.replace(",", "."));
  return Number.isFinite(x) ? x : 0;
};

async function readImage(file: File): Promise<Bg> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return { url: c.toDataURL("image/jpeg", 0.82), widthPx: c.width, heightPx: c.height };
}

/** Voorinstelling voor een sectorpagina: ruimtesoort, plafond en een voorbeeldmaat. */
export type ToolPreset = {
  label: string;
  room: RoomDefaults & { type: string };
  width: number;
  depth: number;
  kelvin?: 3000 | 4000 | 5000 | 6500;
  current?: ProjectInput["settings"]["current"];
};

export function LichtplanTool({ preset }: { preset?: ToolPreset } = {}) {
  const [step, setStep] = useState<Step>("start");
  const [input, setInput] = useState<ProjectInput>(emptyInput());
  const [bg, setBg] = useState<Bg | null>(null);
  const [restored, setRestored] = useState(false);
  const [unlocked, setUnlocked] = useState<{ planUrl: string | null; mailed: boolean; stored: boolean; lead: Record<string, unknown> } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // Werk bewaren in de browser, zodat een bezoeker niets kwijtraakt bij herladen.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.input?.rooms?.length) {
          setInput(saved.input);
          setBg(saved.bg ?? null);
          setStep("tekenen");
          setRestored(true);
        }
      }
    } catch {}
  }, []);
  useEffect(() => {
    if (step === "start") return;
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ input, bg }));
    } catch {
      try {
        localStorage.setItem(STORAGE, JSON.stringify({ input, bg: null }));
      } catch {}
    }
  }, [input, bg, step]);

  const go = (s: Step) => {
    setStep(s);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const reset = () => {
    localStorage.removeItem(STORAGE);
    setInput(emptyInput());
    setBg(null);
    setUnlocked(null);
    setRestored(false);
    go("start");
  };

  return (
    <div className="lp" ref={topRef}>
      <ol className="lp-steps" aria-label="Stappen">
        {(["start", "schaal", "tekenen", "resultaat"] as Step[]).map((s, i) => (
          <li key={s} aria-current={s === step ? "step" : undefined} className={s === step ? "is-on" : ""}>
            <span>{i + 1}</span> {s === "start" ? "Plattegrond" : s === "schaal" ? "Schaal" : s === "tekenen" ? "Ruimtes intekenen" : "Lichtplan"}
          </li>
        ))}
      </ol>

      {step === "start" && (
        <Start
          preset={preset}
          onQuick={(w, d) => {
            setBg(null);
            const base = emptyInput(Math.max(w + 2, 10), Math.max(d + 2, 8));
            const room = newRoom({ x: 1, y: 1, w, h: d }, 1, preset?.room);
            room.name = preset?.label ?? room.name;
            setInput({ ...base, settings: { ...base.settings, kelvin: preset?.kelvin ?? 4000, current: preset?.current ?? "onbekend" }, rooms: [room] });
            go("tekenen");
          }}
          onImage={(b) => {
            setBg(b);
            setInput({ ...emptyInput(), background: null });
            go("schaal");
          }}
          onBlank={(w, h) => {
            setBg(null);
            setInput(emptyInput(w, h));
            go("tekenen");
          }}
        />
      )}

      {step === "schaal" && bg && (
        <Scale
          bg={bg}
          onBack={() => go("start")}
          onDone={(pxPerM) => {
            setInput((cur) => ({
              ...cur,
              canvas: { width: Math.round((bg.widthPx / pxPerM) * 10) / 10, height: Math.round((bg.heightPx / pxPerM) * 10) / 10 },
              background: { widthPx: bg.widthPx, heightPx: bg.heightPx, pxPerM },
            }));
            go("tekenen");
          }}
        />
      )}

      {step === "tekenen" && (
        <Draw
          input={input}
          bgUrl={bg?.url ?? null}
          restored={restored}
          onChange={setInput}
          roomDefaults={preset?.room}
          onReset={reset}
          onRescale={bg ? () => go("schaal") : undefined}
          onDone={() => go("resultaat")}
        />
      )}

      {step === "resultaat" && (
        <Result
          input={input}
          bgUrl={bg?.url ?? null}
          unlocked={unlocked}
          onUnlocked={setUnlocked}
          onEdit={() => go("tekenen")}
          onChange={setInput}
        />
      )}
    </div>
  );
}

/* ---------- Stap 1 ---------- */

function Start({
  preset,
  onQuick,
  onImage,
  onBlank,
}: {
  preset?: ToolPreset;
  onQuick: (w: number, d: number) => void;
  onImage: (b: Bg) => void;
  onBlank: (w: number, h: number) => void;
}) {
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [w, setW] = useState("30");
  const [h, setH] = useState("20");
  const [qw, setQw] = useState(String(preset?.width ?? 12));
  const [qd, setQd] = useState(String(preset?.depth ?? 8));

  const onFile = async (f: File | undefined) => {
    setErr(null);
    if (!f) return;
    if (f.type === "application/pdf") {
      setErr("PDF-upload volgt binnenkort. Exporteer de plattegrond als JPG of PNG, of maak een schermafbeelding.");
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) {
      setErr("Kies een JPG- of PNG-bestand.");
      return;
    }
    if (f.size > 25_000_000) {
      setErr("Dit bestand is groter dan 25 MB.");
      return;
    }
    setBusy(true);
    try {
      onImage(await readImage(f));
    } catch {
      setErr("Dit bestand kunnen we niet openen. Probeer een JPG of PNG.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`lp-start${preset ? " lp-start--3" : ""}`}>
      {preset && (
        <div className="lp-card lp-card--quick">
          <h2>Snel rekenen: {preset.label.toLowerCase()}</h2>
          <p>Geef de maat van de ruimte op. We vullen het gebruik, de plafondhoogte en het plafondtype alvast in; u kunt alles aanpassen.</p>
          <form
            className="lp-inline"
            onSubmit={(e) => {
              e.preventDefault();
              onQuick(Math.min(300, Math.max(2, nf(qw))), Math.min(300, Math.max(2, nf(qd))));
            }}
          >
            <label>Lengte <span className="lp-unit"><input inputMode="decimal" value={qw} onChange={(e) => setQw(e.target.value)} /> m</span></label>
            <label>Breedte <span className="lp-unit"><input inputMode="decimal" value={qd} onChange={(e) => setQd(e.target.value)} /> m</span></label>
            <button className="btn btn--amber" type="submit">Reken direct</button>
          </form>
        </div>
      )}
      <div className="lp-card">
        <h2>Plattegrond uploaden</h2>
        <p>Upload een tekening of foto van uw plattegrond (JPG of PNG). Daarna geeft u één bekende maat op, zodat we op schaal rekenen.</p>
        <label className="btn btn--primary lp-file">
          {busy ? "Bezig met laden…" : "Kies een bestand"}
          <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => onFile(e.target.files?.[0])} disabled={busy} />
        </label>
        {err && <p className="lp-error" role="alert">{err}</p>}
        <p className="lp-muted lp-small">Uw plattegrond gebruiken we alleen voor uw lichtplan en offerte.</p>
      </div>
      <div className="lp-card">
        <h2>Zonder plattegrond</h2>
        <p>Teken uw ruimtes op een raster. Geef op hoe groot het gebouw of de verdieping ongeveer is.</p>
        <form
          className="lp-inline"
          onSubmit={(e) => {
            e.preventDefault();
            onBlank(Math.min(400, Math.max(4, nf(w))), Math.min(400, Math.max(4, nf(h))));
          }}
        >
          <label>Breedte <span className="lp-unit"><input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} /> m</span></label>
          <label>Diepte <span className="lp-unit"><input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} /> m</span></label>
          <button className="btn btn--ghost" type="submit">Start met tekenen</button>
        </form>
      </div>
    </div>
  );
}

/* ---------- Stap 2: schaal ---------- */

function Scale({ bg, onBack, onDone }: { bg: Bg; onBack: () => void; onDone: (pxPerM: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pts, setPts] = useState<{ x: number; y: number }[]>([]);
  const [meters, setMeters] = useState("");
  const [width, setWidth] = useState("");
  const big = Math.max(bg.widthPx, bg.heightPx);

  const click = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    setPts((cur) => (cur.length >= 2 ? [p] : [...cur, p]));
  };

  const dist = pts.length === 2 ? Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) : 0;
  const fromPoints = dist > 5 && nf(meters) > 0 ? dist / nf(meters) : null;
  const fromWidth = nf(width) > 0 ? bg.widthPx / nf(width) : null;
  const pxPerM = fromPoints ?? fromWidth;

  return (
    <div className="lp-scale">
      <div className="lp-scale__intro">
        <h2>Zet de plattegrond op schaal</h2>
        <p>Klik op het begin en het eind van een muur waarvan u de lengte weet, en vul die lengte in. Hoe langer de muur, hoe nauwkeuriger.</p>
      </div>
      <div className="lp-canvas">
        <svg ref={svgRef} viewBox={`0 0 ${bg.widthPx} ${bg.heightPx}`} className="plan-svg plan-svg--room" onPointerDown={click} role="img" aria-label="Plattegrond: klik twee punten aan">
          <image href={bg.url} x={0} y={0} width={bg.widthPx} height={bg.heightPx} />
          {pts.length === 2 && <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke="#ed9204" strokeWidth={big / 250} />}
          {pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={big / 120} fill="#ed9204" stroke="#0e2330" strokeWidth={big / 600} />
          ))}
        </svg>
      </div>
      <form
        className="lp-inline"
        onSubmit={(e) => {
          e.preventDefault();
          if (pxPerM) onDone(pxPerM);
        }}
      >
        <label>
          Lengte tussen de punten
          <span className="lp-unit"><input inputMode="decimal" value={meters} onChange={(e) => setMeters(e.target.value)} placeholder={pts.length === 2 ? "bijv. 12" : "klik eerst 2 punten"} /> m</span>
        </label>
        <span className="lp-muted">of</span>
        <label>
          Breedte van de hele afbeelding
          <span className="lp-unit"><input inputMode="decimal" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="bijv. 40" /> m</span>
        </label>
        <button className="btn btn--primary" type="submit" disabled={!pxPerM}>Verder</button>
        <button className="btn btn--ghost" type="button" onClick={onBack}>Ander bestand</button>
      </form>
      {pxPerM && (
        <p className="lp-muted">
          De plattegrond is dan {(bg.widthPx / pxPerM).toLocaleString("nl-NL", { maximumFractionDigits: 1 })} ×{" "}
          {(bg.heightPx / pxPerM).toLocaleString("nl-NL", { maximumFractionDigits: 1 })} m.
        </p>
      )}
    </div>
  );
}

/* ---------- Stap 3: tekenen ---------- */

function Draw({
  input,
  bgUrl,
  restored,
  onChange,
  roomDefaults,
  onReset,
  onRescale,
  onDone,
}: {
  input: ProjectInput;
  bgUrl: string | null;
  restored: boolean;
  onChange: (i: ProjectInput) => void;
  roomDefaults?: RoomDefaults;
  onReset: () => void;
  onRescale?: () => void;
  onDone: () => void;
}) {
  const [mode, setMode] = useState<Mode>(input.rooms.length ? "select" : "room");
  const [sel, setSel] = useState<string | null>(null);
  const room = input.rooms.find((r) => r.id === sel) ?? null;
  const ws = input.workstations.find((w) => w.id === sel) ?? null;
  const objects = input.objects ?? [];
  const obj = objects.find((o) => o.id === sel) ?? null;
  const setObj = (patch: Partial<PlanObject>) => obj && onChange({ ...input, objects: objects.map((o) => (o.id === obj.id ? { ...o, ...patch } : o)) });

  const setRoom = (patch: Partial<Room>) => room && onChange({ ...input, rooms: input.rooms.map((r) => (r.id === room.id ? { ...r, ...patch } : r)) });
  const setWs = (patch: Partial<Workstation>) => ws && onChange({ ...input, workstations: input.workstations.map((w) => (w.id === ws.id ? { ...w, ...patch } : w)) });
  const remove = () => {
    if (!sel) return;
    onChange({ ...input, rooms: input.rooms.filter((r) => r.id !== sel), workstations: input.workstations.filter((w) => w.id !== sel), objects: objects.filter((o) => o.id !== sel) });
    setSel(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if ((e.key === "Delete" || e.key === "Backspace") && sel && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") remove();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const addByForm = () => {
    const y = input.rooms.reduce((m, r) => Math.max(m, r.y + r.h), 0);
    const r = newRoom({ x: 0, y: y + 0.5 > input.canvas.height - 3 ? 0 : y + (input.rooms.length ? 0.5 : 0), w: Math.min(6, input.canvas.width), h: Math.min(4, input.canvas.height) }, input.rooms.length + 1, roomDefaults);
    onChange({ ...input, rooms: [...input.rooms, r] });
    setSel(r.id);
    setMode("select");
  };

  const missingRetrofit = input.rooms.some((r) => r.mode === "ombouwen" && !(r.retrofit && r.retrofit.count > 0));

  return (
    <div className="lp-draw">
      <div className="lp-toolbar" role="toolbar" aria-label="Tekengereedschap">
        <button type="button" className={mode === "room" ? "is-on" : ""} aria-pressed={mode === "room"} onClick={() => setMode("room")}>▭ Ruimte tekenen</button>
        <button type="button" className={mode === "werkplek" ? "is-on" : ""} aria-pressed={mode === "werkplek"} onClick={() => setMode("werkplek")}>▪ Werkplek</button>
        <button type="button" className={mode === "select" ? "is-on" : ""} aria-pressed={mode === "select"} onClick={() => setMode("select")}>↖ Selecteren en verplaatsen</button>
        <span className="lp-toolbar__sep" aria-hidden="true" />
        {OBJECT_TOOLS.map((t) => (
          <button key={t.kind} type="button" className={mode === t.kind ? "is-on" : ""} aria-pressed={mode === t.kind} onClick={() => setMode(t.kind)}>{t.icon} {t.label}</button>
        ))}
        <span className="lp-toolbar__sep" aria-hidden="true" />
        <button type="button" onClick={addByForm}>+ Ruimte met maten</button>
        <button type="button" onClick={remove} disabled={!sel}>Verwijderen</button>
        <span className="lp-toolbar__spacer" />
        {onRescale && <button type="button" onClick={onRescale}>Schaal aanpassen</button>}
        <button type="button" onClick={() => confirm("Alles wissen en opnieuw beginnen?") && onReset()}>Opnieuw</button>
      </div>
      <p className="lp-hint" aria-live="polite">
        {restored && input.rooms.length > 0 && "We hebben uw vorige tekening teruggezet. "}
        {mode === "room" && "Sleep een rechthoek over een ruimte. Een L-vormige ruimte tekent u als twee rechthoeken."}
        {mode === "werkplek" && "Klik op een plek voor een bureau (1,6 × 0,8 m), of sleep voor een werkbank of andere maat."}
        {mode === "select" && "Klik op een ruimte, werkplek of object om het aan te passen. Sleep om te verplaatsen, sleep het hoekje om de maat te veranderen."}
        {OBJECT_TOOLS.find((t) => t.kind === mode)?.hint}
      </p>

      <div className="lp-draw__grid">
        <div className="lp-canvas">
          <PlanCanvas input={input} bgUrl={bgUrl} mode={mode} selectedId={sel} onSelect={setSel} onChange={onChange} roomDefaults={roomDefaults} />
        </div>

        <aside className="lp-panel" aria-label="Eigenschappen">
          {room && (
            <fieldset className="lp-form">
              <legend>Ruimte</legend>
              <label>Naam <input value={room.name} onChange={(e) => setRoom({ name: e.target.value })} /></label>
              <label>
                Soort ruimte
                <select
                  value={room.type}
                  onChange={(e) => {
                    const t = roomType(e.target.value);
                    setRoom({ type: t.key, ceilingHeight: t.defaultCeiling, ceilingType: t.defaultCeiling >= 4.5 ? "open" : room.ceilingType === "open" ? "beton" : room.ceilingType, environment: t.key === "sanitair" ? "vochtig" : room.environment });
                  }}
                >
                  {ROOM_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label} · {t.lux} lux</option>)}
                </select>
              </label>
              <div className="lp-two">
                <label>Breedte <span className="lp-unit"><input inputMode="decimal" defaultValue={room.w} key={`w${room.id}${room.w}`} onBlur={(e) => setRoom({ w: Math.max(0.5, nf(e.target.value)) })} /> m</span></label>
                <label>Lengte <span className="lp-unit"><input inputMode="decimal" defaultValue={room.h} key={`h${room.id}${room.h}`} onBlur={(e) => setRoom({ h: Math.max(0.5, nf(e.target.value)) })} /> m</span></label>
              </div>
              <label>Plafondhoogte <span className="lp-unit"><input inputMode="decimal" defaultValue={room.ceilingHeight} key={`c${room.id}${room.ceilingHeight}`} onBlur={(e) => setRoom({ ceilingHeight: Math.min(30, Math.max(2, nf(e.target.value))) })} /> m</span></label>
              <label>
                Plafond
                <select value={room.ceilingType} onChange={(e) => setRoom({ ceilingType: e.target.value as Room["ceilingType"] })}>
                  {Object.entries(CEILING_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label className="lp-check"><input type="checkbox" checked={room.environment === "vochtig"} onChange={(e) => setRoom({ environment: e.target.checked ? "vochtig" : "normaal" })} /> Vochtig of stoffig (IP65 nodig)</label>

              <div className="lp-seg" role="radiogroup" aria-label="Nieuwe verlichting of bestaande ombouwen">
                <button type="button" role="radio" aria-checked={room.mode === "nieuw"} className={room.mode === "nieuw" ? "is-on" : ""} onClick={() => setRoom({ mode: "nieuw" })}>Nieuwe armaturen</button>
                <button type="button" role="radio" aria-checked={room.mode === "ombouwen"} className={room.mode === "ombouwen" ? "is-on" : ""} onClick={() => setRoom({ mode: "ombouwen", retrofit: room.retrofit ?? { count: 0, lamp: "T8-120", perFixture: 2 } })}>Bestaande ombouwen</button>
              </div>

              {room.mode === "nieuw" ? (
                <>
                <label>
                  Voorkeur armatuur
                  <select value={room.preference} onChange={(e) => setRoom({ preference: e.target.value as Room["preference"] })}>
                    {Object.entries(KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <KindPreview kind={room.preference} rail={input.settings.rail} />
                </label>
                {room.preference === "rail" && (
                  <RailStylePicker compact value={input.settings.rail} onChange={(rail) => onChange({ ...input, settings: { ...input.settings, rail } })} />
                )}
                </>
              ) : (
                <>
                  <label>
                    Huidige lampen
                    <select value={room.retrofit?.lamp ?? "T8-120"} onChange={(e) => setRoom({ retrofit: { count: room.retrofit?.count ?? 0, perFixture: room.retrofit?.perFixture ?? 1, lamp: e.target.value as NonNullable<Room["retrofit"]>["lamp"] } })}>
                      {Object.entries(RETROFIT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                  <div className="lp-two">
                    <label>Aantal armaturen <input inputMode="numeric" value={room.retrofit?.count || ""} onChange={(e) => setRoom({ retrofit: { ...room.retrofit!, count: Math.max(0, Math.round(nf(e.target.value))) } })} /></label>
                    <label>Lampen per armatuur <input inputMode="numeric" value={room.retrofit?.perFixture ?? 1} onChange={(e) => setRoom({ retrofit: { ...room.retrofit!, perFixture: Math.min(4, Math.max(1, Math.round(nf(e.target.value)))) } })} /></label>
                  </div>
                </>
              )}
              <p className="lp-muted lp-small">
                Norm: {roomType(room.type).lux} <a href="/kennisbank/lux/" target="_blank" rel="noopener">lux</a> gemiddeld, {roomType(room.type).task} lux op werkplekken, <a href="/artikelen/ugr-waarde/" target="_blank" rel="noopener">UGR</a> ≤ {roomType(room.type).ugr}.
              </p>
            </fieldset>
          )}

          {ws && (
            <fieldset className="lp-form">
              <legend>Werkplek</legend>
              <label>Naam <input value={ws.label} onChange={(e) => setWs({ label: e.target.value })} /></label>
              <div className="lp-two">
                <label>Breedte <span className="lp-unit"><input inputMode="decimal" defaultValue={ws.w} key={`ww${ws.id}${ws.w}`} onBlur={(e) => setWs({ w: Math.max(0.3, nf(e.target.value)) })} /> m</span></label>
                <label>Diepte <span className="lp-unit"><input inputMode="decimal" defaultValue={ws.h} key={`wh${ws.id}${ws.h}`} onBlur={(e) => setWs({ h: Math.max(0.3, nf(e.target.value)) })} /> m</span></label>
              </div>
              {!input.rooms.some((r) => inside(r, ws)) && <p className="lp-error">Deze werkplek ligt niet in een ruimte. Sleep hem naar een ingetekende ruimte.</p>}
            </fieldset>
          )}

          {obj && (
            <fieldset className="lp-form">
              <legend>{OBJECT_TOOLS.find((t) => t.kind === obj.kind)?.label}</legend>
              <label>Naam <input value={obj.label} onChange={(e) => setObj({ label: e.target.value })} /></label>
              {(obj.kind === "muur" || obj.kind === "kabelgoot") && (
                <label>Lengte <span className="lp-unit"><input inputMode="decimal" defaultValue={Math.max(obj.w, obj.h)} key={`ol${obj.id}${obj.w}${obj.h}`} onBlur={(e) => { const v = Math.max(0.3, nf(e.target.value)); setObj(obj.w >= obj.h ? { w: v } : { h: v }); }} /> m</span></label>
              )}
              {obj.kind === "obstakel" && (
                <div className="lp-two">
                  <label>Breedte <span className="lp-unit"><input inputMode="decimal" defaultValue={obj.w} key={`ow${obj.id}${obj.w}`} onBlur={(e) => setObj({ w: Math.max(0.2, nf(e.target.value)) })} /> m</span></label>
                  <label>Diepte <span className="lp-unit"><input inputMode="decimal" defaultValue={obj.h} key={`oh${obj.id}${obj.h}`} onBlur={(e) => setObj({ h: Math.max(0.2, nf(e.target.value)) })} /> m</span></label>
                </div>
              )}
              {(obj.kind === "muur" || obj.kind === "obstakel") && (
                <label>
                  Hoogte
                  <span className="lp-unit">
                    <input inputMode="decimal" placeholder={obj.kind === "muur" ? "tot plafond" : "2"} defaultValue={obj.height ?? ""} key={`oz${obj.id}${obj.height}`} onBlur={(e) => setObj({ height: e.target.value.trim() === "" ? undefined : Math.min(30, Math.max(0.1, nf(e.target.value))) })} /> m
                  </span>
                </label>
              )}
              <p className="lp-muted lp-small">{OBJECT_TOOLS.find((t) => t.kind === obj.kind)?.effect}</p>
            </fieldset>
          )}

          {!room && !ws && !obj && (
            <div className="lp-form">
              <h3>Ruimtes ({input.rooms.length})</h3>
              {input.rooms.length === 0 ? (
                <p className="lp-muted">Nog geen ruimtes. Kies <strong>Ruimte tekenen</strong> en sleep over de plattegrond.</p>
              ) : (
                <ul className="lp-list">
                  {input.rooms.map((r) => (
                    <li key={r.id}>
                      <button type="button" data-meting="Ruimte uit de lijst" onClick={() => { setSel(r.id); setMode("select"); }}>
                        {r.name} <span className="lp-muted">· {roomType(r.type).label.split(" (")[0]} · {Math.round(r.w * r.h)} m²</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="lp-muted lp-small">{input.workstations.length} werkplekken ingetekend. Werkplekken zijn optioneel; we controleren daar extra of er genoeg licht valt.</p>
              {objects.length > 0 && (
                <p className="lp-muted lp-small">
                  Ook ingetekend:{" "}
                  {OBJECT_TOOLS.map((t) => ({ t, n: objects.filter((o) => o.kind === t.kind).length }))
                    .filter((x) => x.n > 0)
                    .map((x) => `${x.n} × ${x.t.label.toLowerCase()}`)
                    .join(", ")}
                  .
                </p>
              )}
              <label>
                Gewenste lichtkleur
                <select value={input.settings.kelvin} onChange={(e) => onChange({ ...input, settings: { ...input.settings, kelvin: Number(e.target.value) as 3000 } })}>
                  <option value={3000}>3000 K warm wit (kantine, receptie)</option>
                  <option value={4000}>4000 K neutraal wit (kantoor, algemeen)</option>
                  <option value={5000}>5000 K koel wit (werkplaats)</option>
                  <option value={6500}>6500 K daglicht (magazijn, productie)</option>
                </select>
              </label>
              <label>
                Huidige verlichting <span className="lp-muted">(voor de besparing)</span>
                <select value={input.settings.current ?? "onbekend"} onChange={(e) => onChange({ ...input, settings: { ...input.settings, current: e.target.value as "onbekend" } })}>
                  {CURRENT_SYSTEMS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </label>
              <label>Stroomprijs <span className="lp-unit"><input inputMode="decimal" defaultValue={input.settings.kwhPrice} onBlur={(e) => onChange({ ...input, settings: { ...input.settings, kwhPrice: Math.min(2, Math.max(0, nf(e.target.value))) } })} /> €/kWh</span></label>
            </div>
          )}

          <button type="button" className="btn btn--amber lp-go" disabled={!input.rooms.length || missingRetrofit} onClick={onDone}>
            Bereken mijn lichtplan →
          </button>
          {missingRetrofit && <p className="lp-error lp-small">Vul bij de ruimtes die u ombouwt het aantal armaturen in.</p>}
        </aside>
      </div>
    </div>
  );
}

const OBJECT_TOOLS: { kind: ObjectKind; icon: string; label: string; hint: string; effect: string }[] = [
  {
    kind: "muur",
    icon: "▬",
    label: "Muur",
    hint: "Sleep langs een muur of scheidingswand binnen een ruimte. Een halfhoge wand geeft u daarna een hoogte.",
    effect: "Een muur houdt licht tegen tot zijn hoogte. Zonder hoogte rekenen we tot het plafond.",
  },
  {
    kind: "obstakel",
    icon: "▦",
    label: "Kast of stelling",
    hint: "Sleep over een kast, stelling of machine, of klik voor een kast van 2 × 0,6 m. Geef daarna de hoogte op.",
    effect: "Een kast, stelling of machine werpt schaduw. Daar rekenen we mee: er komen meer armaturen of ze schuiven naar de gangpaden.",
  },
  {
    kind: "kabelgoot",
    icon: "┅",
    label: "Kabelgoot",
    hint: "Sleep langs een kabelgoot of draagrail. Lichtlijnen, highbays en waterdichte armaturen plaatsen we dan bij voorkeur aan de goot.",
    effect: "Lichtlijnen, highbays en waterdichte armaturen hangen we aan de goot als dat genoeg en gelijkmatig licht geeft. In het plan staat hoeveel kabel nodig is.",
  },
  {
    kind: "schakelaar",
    icon: "S",
    label: "Schakelaar",
    hint: "Klik waar een lichtschakelaar zit. Elk armatuur koppelen we aan de dichtstbijzijnde schakelaar in de ruimte.",
    effect: "Bepaalt de schakelgroepen in het plan. Op de hoeveelheid licht heeft een schakelaar geen invloed.",
  },
  {
    kind: "stopcontact",
    icon: "◎",
    label: "Stopcontact",
    hint: "Klik waar een stopcontact of aansluitpunt zit. Dat gaat mee in het plan voor de installateur.",
    effect: "Informatie voor de installatie; op de hoeveelheid licht heeft een stopcontact geen invloed.",
  },
];

/* ---------- Stap 4: resultaat ---------- */

function Result({
  input,
  bgUrl,
  unlocked,
  onUnlocked,
  onEdit,
  onChange,
}: {
  input: ProjectInput;
  onChange: (input: ProjectInput) => void;
  bgUrl: string | null;
  unlocked: { planUrl: string | null; mailed: boolean; stored: boolean; lead: Record<string, unknown> } | null;
  onUnlocked: (u: { planUrl: string | null; mailed: boolean; stored: boolean; lead: Record<string, unknown> }) => void;
  onEdit: () => void;
}) {
  const plan: Plan = useMemo(() => calculate(input), [input]);
  // Ruimtes waarvoor de klant hier de verzorgdere uitvoering koos (om terug te kunnen naar het standaardplan).
  const [upgraded, setUpgraded] = useState<Record<string, FixtureKind>>({});
  const setPreference = (roomId: string, preference: Room["preference"]) =>
    onChange({ ...input, rooms: input.rooms.map((r) => (r.id === roomId ? { ...r, preference } : r)) });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sentFor, setSentFor] = useState<string | null>(unlocked ? JSON.stringify(input) : null);
  const changedSinceSend = unlocked && sentFor !== JSON.stringify(input);

  const submit = async (lead: Record<string, unknown>, website = "") => {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/lichtplan/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, input, floorplan: input.background ? bgUrl : null, website }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Er ging iets mis.");
      onUnlocked({ planUrl: json.planUrl, mailed: json.mailed, stored: json.stored, lead });
      setSentFor(JSON.stringify(input));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Er ging iets mis. Probeer het opnieuw.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lp-result">
      <div className="lp-result__head">
        <div>
          <h2>{unlocked ? "Uw lichtplan" : "Uw lichtplan is klaar"}</h2>
          <p className="lp-muted">
            {plan.rooms.length} {plan.rooms.length === 1 ? "ruimte" : "ruimtes"}, {Math.round(plan.rooms.reduce((s, r) => s + r.area, 0))} m²
          </p>
        </div>
        <div className="lp-actions">
          <button type="button" className="btn btn--ghost" onClick={onEdit}>← Tekening aanpassen</button>
          {unlocked && <button type="button" className="btn btn--ghost" onClick={() => window.print()}>Opslaan als PDF</button>}
        </div>
      </div>

      {!unlocked && (
        <>
          <PlanTotals plan={plan} />
          <EbpNote plan={plan} />
          <div className="lp-canvas lp-canvas--result is-locked">
            <PlanCanvas input={input} bgUrl={bgUrl} mode="view" plan={plan} blurPlan label="Lichtplan: armaturen op de plattegrond" />
            <div className="lp-lock">
              <p><strong>{plan.totals.fixtures} armaturen en lampen</strong> ingepland. Vul uw gegevens in om het volledige plan, de productlijst en de offerte te zien.</p>
            </div>
          </div>
        </>
      )}

      {!unlocked && (plan.rooms.some((r) => r.upgrade) || Object.keys(upgraded).length > 0) && (
        <section className="lp-upgrade" aria-labelledby="lp-upgrade-title">
          <h3 id="lp-upgrade-title">Liever een fraaiere uitstraling?</h3>
          <p className="lp-muted">
            Het plan kiest nu de armaturen die aan de norm voldoen en over vijf jaar het voordeligst zijn, aanschaf en stroom samen. In ruimtes waar mensen werken of bezoekers ontvangen, past
            ook een verzorgdere uitvoering. Met één klik rekenen we het plan opnieuw door.
          </p>
          <ul>
            {plan.rooms.map((r) => {
              const chosen = upgraded[r.roomId];
              if (chosen) {
                const img = kindImage(chosen, input.settings.rail);
                return (
                  <li key={r.roomId} className="lp-upgrade__card is-on">
                    {img && <img src={img.image} alt="" width={72} height={72} loading="lazy" />}
                    <div>
                      <strong>{r.name}</strong>
                      <span>✓ Gekozen: {KIND_LABELS[chosen]?.toLowerCase()}, {r.count} stuks, {r.achievedLux ?? "–"} lux</span>
                    </div>
                    <button type="button" className="btn btn--ghost" onClick={() => { setPreference(r.roomId, "auto"); setUpgraded((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== r.roomId))); }}>Terug naar standaard</button>
                  </li>
                );
              }
              const u = r.upgrade;
              if (!u) return null;
              return (
                <li key={r.roomId} className="lp-upgrade__card">
                  {u.image && <img src={u.image} alt="" width={72} height={72} loading="lazy" />}
                  <div>
                    <strong>{r.name}: {u.label.toLowerCase()}</strong>
                    <span>
                      {u.count} stuks, {u.achievedLux} lux
                      {u.onRequest ? ", op aanvraag" : u.extraExcl > 0 ? `, ca. ${eurUi.format(u.extraExcl)} meer excl. btw` : `, ca. ${eurUi.format(-u.extraExcl)} minder in aanschaf excl. btw`}
                    </span>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => { setUpgraded((x) => ({ ...x, [r.roomId]: u.preference })); setPreference(r.roomId, u.preference); }}>Kies deze uitvoering</button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!unlocked && plan.rooms.some((r) => r.fixture?.id.startsWith("rail-") || r.upgrade?.preference === "rail" || r.option) && (
        <section className="lp-upgrade lp-railstyle" aria-label="Uitvoering railverlichting">
          <h3>Uitvoering railverlichting</h3>
          <p className="lp-muted">De Lighto rails en spots zijn er in wit en zwart, met verschillende spots. Uw keuze komt in het plan en de offerte.</p>
          <RailStylePicker value={input.settings.rail} onChange={(rail) => onChange({ ...input, settings: { ...input.settings, rail } })} />
        </section>
      )}

      {!unlocked ? (
        <div className="lp-gate">
          <div>
            <h3>Zo ziet uw plan eruit</h3>
            <RoomSummary plan={plan} detail={false} />
          </div>
          <LeadForm busy={busy} err={err} onSubmit={submit} />
        </div>
      ) : (
        <>
          <div className="lp-done" role="status">
            {unlocked.mailed ? (
              <p>We hebben het lichtplan en de indicatieve offerte gemaild naar <strong>{String(unlocked.lead.email)}</strong>.</p>
            ) : (
              <p>Bedankt, {String(unlocked.lead.name)}. Hieronder staat uw volledige lichtplan.</p>
            )}
            <p>Een specialist van Lampgoedkoop Pro controleert het plan en stuurt u binnen één werkdag de definitieve offerte met projectprijzen.</p>
            {unlocked.planUrl && <p><a href={unlocked.planUrl}>Bewaar de link naar uw lichtplan</a></p>}
            {changedSinceSend && (
              <p>
                U heeft de tekening aangepast.{" "}
                <button type="button" className="btn btn--primary" disabled={busy} onClick={() => submit(unlocked.lead)}>{busy ? "Versturen…" : "Bijgewerkte offerte aanvragen"}</button>
              </p>
            )}
            {err && <p className="lp-error">{err}</p>}
          </div>
          <PlanDocument
            plan={plan}
            company={String(unlocked.lead.company ?? "")}
            contact={String(unlocked.lead.name ?? "")}
            date={new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}
            kwhPrice={input.settings.kwhPrice}
            kelvin={input.settings.kelvin}
            current={input.settings.current}
            rail={input.settings.rail}
            canvas={<div className="lp-canvas lp-canvas--result"><PlanCanvas input={input} bgUrl={bgUrl} mode="view" plan={plan} label="Lichtplan: armaturen op de plattegrond" /></div>}
          />
        </>
      )}
    </div>
  );
}

function LeadForm({ busy, err, onSubmit }: { busy: boolean; err: string | null; onSubmit: (lead: Record<string, unknown>, website: string) => void }) {
  return (
    <form
      className="lp-lead"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        onSubmit(
          {
            name: f.get("name"),
            company: f.get("company"),
            email: f.get("email"),
            phone: f.get("phone"),
            notes: f.get("notes"),
            privacy: f.get("privacy") === "on",
            marketing: f.get("marketing") === "on",
          },
          String(f.get("website") ?? ""),
        );
      }}
    >
      <h3>Ontvang uw lichtplan en offerte</h3>
      <label>Naam <input name="name" required autoComplete="name" /></label>
      <label>Bedrijfsnaam <input name="company" required autoComplete="organization" /></label>
      <label>Zakelijk e-mailadres <input name="email" type="email" required autoComplete="email" /></label>
      <label>Telefoon <span className="lp-muted">(optioneel)</span> <input name="phone" type="tel" autoComplete="tel" /></label>
      <label>Opmerkingen <span className="lp-muted">(optioneel)</span> <textarea name="notes" rows={3} placeholder="Bijvoorbeeld: gewenste leverdatum, dimmen, noodverlichting" /></label>
      <label className="lp-hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="lp-check"><input type="checkbox" name="privacy" required /> <span>Ik ga akkoord met de <Link href="/privacy/" target="_blank">privacyverklaring</Link>. Lampgoedkoop Pro gebruikt mijn gegevens om het lichtplan en de offerte te maken en op te volgen.</span></label>
      <label className="lp-check"><input type="checkbox" name="marketing" /> <span>Stuur mij af en toe verlichtingstips en aanbiedingen.</span></label>
      <button className="btn btn--amber" type="submit" disabled={busy}>{busy ? "Versturen…" : "Toon mijn lichtplan en offerte"}</button>
      {err && <p className="lp-error" role="alert">{err}</p>}
    </form>
  );
}

const eurUi = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** Kleine productfoto bij het gekozen armatuurtype, ter illustratie. */
function KindPreview({ kind, rail }: { kind: string; rail?: RailStyle }) {
  const img = kind === "auto" ? null : kindImage(kind, rail);
  if (!img) return null;
  return (
    <span className="lp-kindpreview">
      <img src={img.image} alt={`Voorbeeld: ${img.name}`} width={56} height={56} loading="lazy" />
      <span className="lp-muted">Voorbeeld uit ons assortiment</span>
    </span>
  );
}

/** Kleur van rail en spots en het type railspot; geldt voor alle railverlichting in het plan. */
function RailStylePicker({ value, onChange, compact }: { value?: RailStyle; onChange: (v: RailStyle) => void; compact?: boolean }) {
  const v: RailStyle = value ?? { color: "wit", spot: "basis" };
  const img = compact ? null : kindImage("rail", v);
  return (
    <div className={compact ? "lp-railpick lp-railpick--compact" : "lp-railpick"}>
      {img && <img src={img.image} alt={`Voorbeeld: ${RAIL_SPOTS[v.spot]}, ${RAIL_COLORS[v.color].toLowerCase()}`} width={56} height={56} />}
      <label>
        Kleur rail en spots
        <select value={v.color} onChange={(e) => onChange({ ...v, color: e.target.value as RailStyle["color"] })}>
          {Object.entries(RAIL_COLORS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      <label>
        Railspot
        <select value={v.spot} onChange={(e) => onChange({ ...v, spot: e.target.value as RailStyle["spot"] })}>
          {Object.entries(RAIL_SPOTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
    </div>
  );
}
