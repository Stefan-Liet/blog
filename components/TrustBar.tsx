import { site, trust } from "@/lib/site";

/** Kerncijfers van Lampgoedkoop als vertrouwensblok. `compact` voor in een paginakop. */
export function TrustBar({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`trustbar${compact ? " trustbar--compact" : ""}`} aria-label={`Over ${site.owner}`}>
      {!compact && <p className="trustbar__lead">Lampenwijzer is het kennisplatform van {site.owner}, onderdeel van Lampgoedkoop:</p>}
      <dl>
        {trust.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.value}</dt>
            <dd>{f.label}</dd>
          </div>
        ))}
      </dl>
      {!compact && <p className="trustbar__company">{trust.company}</p>}
    </aside>
  );
}
