import { useId } from "react";

type Tone = "default" | "inverse";
type Props = { size?: number; withWordmark?: boolean; tone?: Tone };

/** Geometrie van het beeldmerk, in de coördinaten van het originele logobestand. */
export const MARK_VIEWBOX = "96 184 440 328";
export const MARK_L =
  "M246 190 H342 L292 296 L268 297 L208 325 L204 332 V443 H388 L352 500 Q348 506 338 506 H132 Q98 506 107 474 L229 199 Q233 190 246 190 Z";
export const MARK_BEAM = "M206 328 L270 296 L530 494 L360 502 L204 446 Z";

/**
 * Lampenwijzer-beeldmerk: een L met een lamp in de binnenhoek,
 * waaruit een lichtbundel naar rechtsonder valt.
 */
export function Mark({ size = 40, tone = "default" }: { size?: number; tone?: Tone }) {
  const id = useId().replace(/:/g, "");
  const ink = tone === "inverse" ? "var(--paper)" : "var(--ink)";
  const width = Math.round((size * 440) / 328);
  return (
    <svg width={width} height={size} viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`beam-${id}`} gradientUnits="userSpaceOnUse" x1="232" y1="312" x2="500" y2="500">
          <stop offset="0" style={{ stopColor: "var(--beam)", stopOpacity: 0.55 }} />
          <stop offset="0.3" style={{ stopColor: "var(--beam)" }} />
          <stop offset="1" style={{ stopColor: "var(--beam)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={MARK_BEAM} fill={`url(#beam-${id})`} />
      <path d={MARK_L} fill={ink} />
      <ellipse cx="238" cy="312" rx="33" ry="8" transform="rotate(-27 238 312)" style={{ fill: "var(--beam-soft)" }} />
    </svg>
  );
}

export function Logo({ size = 36, withWordmark = true, tone = "default" }: Props) {
  return (
    <span className={`logo logo--${tone}`}>
      <Mark size={size} tone={tone} />
      {withWordmark && (
        <span className="logo__word">
          Lampen<span className="logo__accent">wijzer</span>
        </span>
      )}
    </span>
  );
}
