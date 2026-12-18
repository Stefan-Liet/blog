type Tone = "default" | "inverse";
type Props = { size?: number; withWordmark?: boolean; withTagline?: boolean; tone?: Tone };

/** Beeldmerk: een lampenkap in logogrijs met een lichtbundel in Pro-oranje. */
export const MARK_VIEWBOX = "0 0 40 40";
export const MARK_SHADE = "M13 5h14l3 8H10z";
export const MARK_BEAM = "M11 15h18l9 20H2z";

export function Mark({ size = 40, tone = "default" }: { size?: number; tone?: Tone }) {
  return (
    <svg width={size} height={size} viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
      <path d={MARK_SHADE} fill={tone === "inverse" ? "#fff" : "var(--slate)"} />
      <path d={MARK_BEAM} fill="var(--amber)" />
    </svg>
  );
}

export function Logo({ size = 36, withWordmark = true, withTagline = false, tone = "default" }: Props) {
  return (
    <span className={`logo logo--${tone}`}>
      <Mark size={size} tone={tone} />
      {withWordmark && (
        <span className="logo__text">
          <span className="logo__word">lampenwijzer</span>
          {withTagline && <span className="logo__tag">kennisplatform van Lampgoedkoop Pro</span>}
        </span>
      )}
    </span>
  );
}
