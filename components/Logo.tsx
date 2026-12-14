type Props = { size?: number; withWordmark?: boolean; tone?: "default" | "inverse" | "amber" };

/**
 * Lampenwijzer-beeldmerk: een wijzerplaat met een naald (de wijzer) en
 * een lichtbundel (de lamp). De naald wijst de keuze aan, de bundel valt
 * waar het licht nodig is.
 */
export function Mark({ size = 40, tone = "default" }: { size?: number; tone?: Props["tone"] }) {
  const ink = tone === "inverse" ? "var(--paper)" : "var(--ink)";
  const beam = tone === "amber" ? "var(--paper)" : "var(--amber)";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="20" fill="none" stroke={ink} strokeWidth="3.5" />
      <path d="M24 24 L42.79 30.84 A20 20 0 0 1 30.84 42.79 Z" fill={beam} />
      <path d="M13.4 13.4 L26.3 21.7 L21.7 26.3 Z" fill={ink} />
      <circle cx="24" cy="24" r="3" fill={ink} />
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
