type Tone = "default" | "inverse";
type Props = { size?: number; withWordmark?: boolean; withTagline?: boolean; tone?: Tone };

/**
 * Beeldmerk: een L van twee lichtbanen in Pro-oranje. De schuine baan valt als een lichtbundel
 * op de liggende baan; waar ze elkaar raken is het oranje het diepst.
 */
export const MARK_VIEWBOX = "0 0 40 40";
export const MARK_SLANT = "M17.6 1.5h10.6a1.6 1.6 0 0 1 1.45 2.25L15.2 36.6a2 2 0 0 1-1.83 1.2H3.1a1.6 1.6 0 0 1-1.46-2.25L16.15 2.45a1.6 1.6 0 0 1 1.45-.95z";
export const MARK_BASE = "M3.2 26.2h33.4a1.6 1.6 0 0 1 1.48 2.2l-3.4 8.3a1.8 1.8 0 0 1-1.67 1.1H3.2a1.6 1.6 0 0 1-1.6-1.6v-8.4a1.6 1.6 0 0 1 1.6-1.6z";
export const MARK_COLORS = { light: "#fbc47a", base: "#f6931d", deep: "#e2700c", pale: "#fde2b8" };

export function Mark({ size = 40 }: { size?: number; tone?: Tone }) {
  const c = MARK_COLORS;
  return (
    <svg width={size} height={size} viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lw-slant" x1="24" y1="2" x2="8" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.55" stopColor={c.base} />
          <stop offset="1" stopColor={c.deep} />
        </linearGradient>
        <linearGradient id="lw-base" x1="2" y1="32" x2="38" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.deep} />
          <stop offset="0.4" stopColor={c.base} />
          <stop offset="1" stopColor={c.pale} />
        </linearGradient>
      </defs>
      <path d={MARK_SLANT} fill="url(#lw-slant)" />
      <path d={MARK_BASE} fill="url(#lw-base)" opacity="0.92" />
    </svg>
  );
}

export function Logo({ size = 36, withWordmark = true, withTagline = false, tone = "default" }: Props) {
  return (
    <span className={`logo logo--${tone}`}>
      <Mark size={size} />
      {withWordmark && (
        <span className="logo__text">
          <span className="logo__word">Lampenwijzer<span className="logo__tld">.nl</span></span>
          {withTagline && <span className="logo__tag">kennisplatform van Lampgoedkoop Pro</span>}
        </span>
      )}
    </span>
  );
}
