"use client";

import { useRef, useState } from "react";
import { FIXTURES } from "@/lib/lichtplan/calc";
import { roomType } from "@/lib/lichtplan/norms";
import type { Plan, ProjectInput, Room, Workstation } from "@/lib/lichtplan/types";

export type Mode = "select" | "room" | "werkplek" | "view";

type Props = {
  input: ProjectInput;
  bgUrl?: string | null;
  mode: Mode;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onChange?: (input: ProjectInput) => void;
  plan?: Plan | null;
  blurPlan?: boolean;
  label?: string;
  roomDefaults?: RoomDefaults;
};

type Rect = { x: number; y: number; w: number; h: number };
type Drag = { kind: "move" | "resize"; id: string; what: "room" | "ws"; ox: number; oy: number; start: Rect };

const snap = (v: number) => Math.round(v * 10) / 10;
const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export type RoomDefaults = Partial<Pick<Room, "type" | "ceilingHeight" | "ceilingType" | "environment" | "preference">>;

export function newRoom(r: Rect, index: number, defaults: RoomDefaults = {}): Room {
  return {
    id: uid("r"),
    name: `Ruimte ${index}`,
    type: "kantoor",
    ceilingHeight: 2.7,
    ceilingType: "systeemplafond",
    environment: "normaal",
    preference: "auto",
    mode: "nieuw",
    ...defaults,
    ...r,
  };
}

export function newWorkstation(r: Rect, index: number): Workstation {
  return { id: uid("w"), label: `Werkplek ${index}`, ...r };
}

export function PlanCanvas({ input, bgUrl, mode, selectedId, onSelect, onChange, plan, blurPlan, label, roomDefaults }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draft, setDraft] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const drag = useRef<Drag | null>(null);

  const W = input.canvas.width;
  const H = input.canvas.height;
  const big = Math.max(W, H);
  const pad = big * 0.03;
  const fs = Math.max(0.18, big / 60);
  const sw = big / 700;
  const editable = mode !== "view" && Boolean(onChange);

  const toM = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  };

  const update = (what: "room" | "ws", id: string, r: Rect) => {
    if (!onChange) return;
    if (what === "room") onChange({ ...input, rooms: input.rooms.map((x) => (x.id === id ? { ...x, ...r } : x)) });
    else onChange({ ...input, workstations: input.workstations.map((x) => (x.id === id ? { ...x, ...r } : x)) });
  };

  const onDown = (e: React.PointerEvent) => {
    if (!editable) return;
    const p = toM(e);
    if (mode === "room" || mode === "werkplek") {
      svgRef.current!.setPointerCapture(e.pointerId);
      setDraft({ x0: snap(p.x), y0: snap(p.y), x1: snap(p.x), y1: snap(p.y) });
    } else onSelect?.(null);
  };

  const startDrag = (e: React.PointerEvent, what: "room" | "ws", item: Rect & { id: string }, kind: "move" | "resize") => {
    if (mode !== "select" || !editable) return;
    e.stopPropagation();
    onSelect?.(item.id);
    const p = toM(e);
    svgRef.current!.setPointerCapture(e.pointerId);
    drag.current = { kind, id: item.id, what, ox: p.x, oy: p.y, start: { x: item.x, y: item.y, w: item.w, h: item.h } };
  };

  const onMove = (e: React.PointerEvent) => {
    if (draft) {
      const p = toM(e);
      setDraft({ ...draft, x1: snap(p.x), y1: snap(p.y) });
    } else if (drag.current) {
      const d = drag.current;
      const p = toM(e);
      const dx = p.x - d.ox;
      const dy = p.y - d.oy;
      const min = d.what === "room" ? 0.5 : 0.3;
      const r =
        d.kind === "move"
          ? { ...d.start, x: snap(d.start.x + dx), y: snap(d.start.y + dy) }
          : { ...d.start, w: Math.max(min, snap(d.start.w + dx)), h: Math.max(min, snap(d.start.h + dy)) };
      update(d.what, d.id, r);
    }
  };

  const onUp = () => {
    drag.current = null;
    if (!draft || !onChange) return;
    const x = Math.min(draft.x0, draft.x1);
    const y = Math.min(draft.y0, draft.y1);
    const w = Math.abs(draft.x1 - draft.x0);
    const h = Math.abs(draft.y1 - draft.y0);
    setDraft(null);
    if (mode === "room") {
      if (w < 0.5 || h < 0.5) return;
      const room = newRoom({ x, y, w: snap(w), h: snap(h) }, input.rooms.length + 1, roomDefaults);
      onChange({ ...input, rooms: [...input.rooms, room] });
      onSelect?.(room.id);
    } else {
      // Klikken zonder slepen plaatst een bureau van 1,6 x 0,8 m rond het klikpunt.
      const clicked = w < 0.3 || h < 0.3;
      const r = clicked ? { x: snap(draft.x0 - 0.8), y: snap(draft.y0 - 0.4), w: 1.6, h: 0.8 } : { x, y, w: snap(w), h: snap(h) };
      const ws = newWorkstation(r, input.workstations.length + 1);
      onChange({ ...input, workstations: [...input.workstations, ws] });
      onSelect?.(ws.id);
    }
  };

  const bg = input.background;
  const results = new Map(plan?.rooms.map((r) => [r.roomId, r]) ?? []);
  const wsLux = new Map(plan?.rooms.flatMap((r) => r.workstations.map((w) => [w.id, w])) ?? []);
  const scaleBar = big > 60 ? 10 : big > 20 ? 5 : 1;
  // Zonder achtergrond toont de weergave alleen het getekende deel, niet het hele lege raster.
  const crop = mode === "view" && !bgUrl && input.rooms.length > 0;
  const vb = crop
    ? (() => {
        const x0 = Math.max(0, Math.min(...input.rooms.map((r) => r.x)) - pad);
        const y0 = Math.max(0, Math.min(...input.rooms.map((r) => r.y)) - pad);
        const x1 = Math.min(W, Math.max(...input.rooms.map((r) => r.x + r.w)) + pad);
        const y1 = Math.min(H, Math.max(...input.rooms.map((r) => r.y + r.h)) + pad);
        return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad, bottom: y1, left: x0 };
      })()
    : { x: -pad, y: -pad, w: W + 2 * pad, h: H + 2 * pad, bottom: H, left: 0 };

  return (
    <svg
      ref={svgRef}
      className={`plan-svg plan-svg--${mode}`}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="img"
      aria-label={label ?? "Plattegrond met ruimtes en werkplekken"}
    >
      <defs>
        <pattern id="lp-grid" width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M 1 0 L 0 0 0 1" fill="none" stroke="#d8d1c2" strokeWidth={sw * 0.6} />
        </pattern>
        <radialGradient id="lp-glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.75" />
          <stop offset="0.55" stopColor="#ed9204" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ed9204" stopOpacity="0" />
        </radialGradient>
        <filter id="lp-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={big / 45} />
        </filter>
      </defs>

      <rect x={0} y={0} width={W} height={H} fill="#fffdf8" />
      {bg && bgUrl ? (
        <image href={bgUrl} x={0} y={0} width={bg.widthPx / bg.pxPerM} height={bg.heightPx / bg.pxPerM} opacity={0.85} preserveAspectRatio="none" />
      ) : (
        <rect x={0} y={0} width={W} height={H} fill="url(#lp-grid)" />
      )}

      {input.rooms.map((room) => {
        const sel = room.id === selectedId;
        const res = results.get(room.id);
        return (
          <g key={room.id}>
            <rect
              x={room.x}
              y={room.y}
              width={room.w}
              height={room.h}
              className="plan-room"
              fill={plan ? "rgba(14,35,48,0.06)" : "rgba(251,230,191,0.55)"}
              stroke={sel ? "#ed9204" : "#0e2330"}
              strokeWidth={sel ? sw * 4 : sw * 2}
              onPointerDown={(e) => startDrag(e, "room", room, "move")}
            />
            {res && res.positions.length > 0 && (
              <g filter={blurPlan ? "url(#lp-blur)" : undefined} pointerEvents="none">
                <clipPath id={`clip-${room.id}`}>
                  <rect x={room.x} y={room.y} width={room.w} height={room.h} />
                </clipPath>
                <g clipPath={`url(#clip-${room.id})`}>
                  {res.positions.map((p, i) => (
                    <circle key={i} cx={p.x} cy={p.y} r={Math.sqrt((res.area || 1) / res.count) * 0.85} fill="url(#lp-glow)" />
                  ))}
                </g>
                {res.positions.map((p, i) => (
                  <FixtureMark key={i} x={p.x} y={p.y} kind={FIXTURES.find((f) => f.id === res.fixture?.id)?.kind ?? "paneel"} big={big} />
                ))}
              </g>
            )}
            <text x={room.x + fs * 0.4} y={room.y + fs * 1.2} fontSize={fs} className="plan-label" pointerEvents="none">
              {room.name}
            </text>
            <text x={room.x + fs * 0.4} y={room.y + fs * 2.3} fontSize={fs * 0.75} className="plan-sub" pointerEvents="none">
              {`${room.w.toLocaleString("nl-NL")} × ${room.h.toLocaleString("nl-NL")} m · ${room.ceilingHeight.toLocaleString("nl-NL")} m hoog`}
              {res && !blurPlan && res.achievedLux !== null ? ` · ${res.achievedLux} lux` : ""}
              {!res ? ` · ${roomType(room.type).label.split(" (")[0]}` : ""}
            </text>
            {sel && editable && (
              <rect
                x={room.x + room.w - fs * 0.5}
                y={room.y + room.h - fs * 0.5}
                width={fs}
                height={fs}
                className="plan-handle"
                onPointerDown={(e) => startDrag(e, "room", room, "resize")}
              />
            )}
          </g>
        );
      })}

      {input.workstations.map((w) => {
        const sel = w.id === selectedId;
        const r = wsLux.get(w.id);
        return (
          <g key={w.id}>
            <rect
              x={w.x}
              y={w.y}
              width={w.w}
              height={w.h}
              rx={sw * 3}
              className="plan-ws"
              stroke={sel ? "#ed9204" : "#1f3a4d"}
              strokeWidth={sel ? sw * 3 : sw * 1.5}
              onPointerDown={(e) => startDrag(e, "ws", w, "move")}
            />
            {r && !blurPlan && (
              <text x={w.x + w.w / 2} y={w.y - fs * 0.25} fontSize={fs * 0.7} textAnchor="middle" className={r.ok ? "plan-lux plan-lux--ok" : "plan-lux plan-lux--low"} pointerEvents="none">
                {r.lux} lux
              </text>
            )}
            {sel && editable && (
              <rect x={w.x + w.w - fs * 0.35} y={w.y + w.h - fs * 0.35} width={fs * 0.7} height={fs * 0.7} className="plan-handle" onPointerDown={(e) => startDrag(e, "ws", w, "resize")} />
            )}
          </g>
        );
      })}

      {draft && (
        <rect
          x={Math.min(draft.x0, draft.x1)}
          y={Math.min(draft.y0, draft.y1)}
          width={Math.abs(draft.x1 - draft.x0)}
          height={Math.abs(draft.y1 - draft.y0)}
          fill={mode === "room" ? "rgba(237,146,4,0.2)" : "rgba(31,58,77,0.3)"}
          stroke="#ed9204"
          strokeWidth={sw * 2}
          strokeDasharray={`${sw * 6} ${sw * 4}`}
        />
      )}

      <g transform={`translate(${vb.left} ${vb.bottom + pad * 0.55})`} pointerEvents="none">
        <line x1={0} x2={scaleBar} y1={0} y2={0} stroke="#0e2330" strokeWidth={sw * 3} />
        <text x={scaleBar + fs * 0.3} y={fs * 0.3} fontSize={fs * 0.7} className="plan-sub">{scaleBar} m</text>
      </g>
    </svg>
  );
}

function FixtureMark({ x, y, kind, big }: { x: number; y: number; kind: string; big: number }) {
  const min = big / 160;
  const fill = "#0e2330";
  if (kind === "paneel") {
    const s = Math.max(0.6, min);
    return <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill="#fff6dc" stroke={fill} strokeWidth={s / 10} />;
  }
  if (kind === "waterdicht" || kind === "lichtlijn") {
    const l = Math.max(1.5, min * 2);
    const t = Math.max(0.16, min / 2.5);
    return <rect x={x - l / 2} y={y - t / 2} width={l} height={t} rx={t / 2} fill="#fff6dc" stroke={fill} strokeWidth={t / 4} />;
  }
  if (kind === "highbay") {
    const r = Math.max(0.35, min / 1.6);
    return (
      <g>
        <circle cx={x} cy={y} r={r} fill="#fff6dc" stroke={fill} strokeWidth={r / 5} />
        <circle cx={x} cy={y} r={r / 3} fill={fill} />
      </g>
    );
  }
  const r = Math.max(0.12, min / 3);
  return <circle cx={x} cy={y} r={r} fill="#fff6dc" stroke={fill} strokeWidth={r / 3} />;
}
