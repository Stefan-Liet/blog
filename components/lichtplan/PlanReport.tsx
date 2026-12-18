import type { Plan } from "@/lib/lichtplan/types";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const eur0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });

export function PlanTotals({ plan }: { plan: Plan }) {
  const t = plan.totals;
  return (
    <dl className="lp-totals">
      <div><dt>Armaturen en lampen</dt><dd>{num.format(t.fixtures)}</dd></div>
      <div><dt>Totaal vermogen</dt><dd>{num.format(t.watt)} W</dd></div>
      <div><dt>Stroomkosten per jaar</dt><dd>{eur0.format(t.costPerYear)}</dd></div>
      {t.savingPerYear !== null && <div><dt>Besparing door ombouw</dt><dd>{eur0.format(t.savingPerYear)} per jaar</dd></div>}
    </dl>
  );
}

export function RoomSummary({ plan, detail }: { plan: Plan; detail: boolean }) {
  return (
    <div className="lp-table-wrap">
      <table className="lp-table">
        <thead>
          <tr>
            <th scope="col">Ruimte</th>
            <th scope="col">Norm</th>
            <th scope="col">Lichtplan</th>
            {detail && <th scope="col">Armatuur</th>}
          </tr>
        </thead>
        <tbody>
          {plan.rooms.map((r) => (
            <tr key={r.roomId}>
              <td>
                <strong>{r.name}</strong>
                <br />
                <span className="lp-muted">{r.typeLabel}, {num.format(r.area)} m²</span>
              </td>
              <td>{r.targetLux} lux</td>
              <td>
                {r.mode === "ombouwen" ? (
                  <>Ombouw: {r.count} LED-lampen</>
                ) : r.achievedLux !== null ? (
                  <>
                    <span className={r.achievedLux >= r.targetLux ? "lp-ok" : "lp-low"}>{r.achievedLux >= r.targetLux ? "✓" : "!"}</span>{" "}
                    {detail ? `${r.achievedLux} lux, ${r.count} stuks` : "voldoet aan de norm"}
                  </>
                ) : (
                  "maatwerk"
                )}
              </td>
              {detail && <td>{r.fixture?.name ?? "Maatwerk, we nemen contact op"}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Quote({ plan }: { plan: Plan }) {
  return (
    <div className="lp-table-wrap">
      <table className="lp-table lp-quote">
        <thead>
          <tr>
            <th scope="col">Aantal</th>
            <th scope="col">Product</th>
            <th scope="col" className="lp-num">Per stuk</th>
            <th scope="col" className="lp-num">Totaal excl. btw</th>
          </tr>
        </thead>
        <tbody>
          {plan.lines.map((l, i) => (
            <tr key={i}>
              <td>{l.qty}×</td>
              <td>
                {l.url ? <a href={l.url} target="_blank" rel="noopener">{l.name}</a> : l.name}
                {l.sku && <span className="lp-muted"> · art. {l.sku}</span>}
                {l.onRequest && <span className="lp-tag">op aanvraag</span>}
              </td>
              <td className="lp-num">{l.unitPrice !== null ? eur.format(l.unitPrice / 1.21) : "op aanvraag"}</td>
              <td className="lp-num">{l.unitPrice !== null ? eur.format((l.unitPrice / 1.21) * l.qty) : "op aanvraag"}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td></td>
            <th scope="row">Indicatief totaal excl. btw{plan.totals.hasOnRequest ? ", zonder posten op aanvraag" : ""}</th>
            <td></td>
            <td className="lp-num"><strong>{eur.format(plan.totals.priceExcl)}</strong></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function Warnings({ plan }: { plan: Plan }) {
  const items = plan.rooms.flatMap((r) => [...new Set(r.warnings)].map((w) => ({ room: r.name, w })));
  if (!items.length) return null;
  return (
    <div className="lp-notes">
      <h3>Aandachtspunten</h3>
      <ul>
        {items.map((x, i) => (
          <li key={i}><strong>{x.room}:</strong> {x.w}</li>
        ))}
      </ul>
    </div>
  );
}

export function Disclaimer() {
  return (
    <p className="lp-muted lp-small">
      Indicatief lichtplan, berekend met de lumenmethode en de eisen uit NEN-EN 12464-1. Een specialist van Lampgoedkoop Pro
      controleert het plan en maakt de definitieve berekening en offerte met projectprijzen. Prijzen zijn webshopprijzen, omgerekend
      naar excl. btw.
    </p>
  );
}
