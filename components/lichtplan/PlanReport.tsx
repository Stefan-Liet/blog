import Link from "next/link";
import { Mark } from "@/components/Logo";
import { CURRENT_SYSTEMS, maintenance } from "@/lib/lichtplan/norms";
import type { Plan } from "@/lib/lichtplan/types";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const eur0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PlanTotals({ plan }: { plan: Plan }) {
  const t = plan.totals;
  return (
    <dl className="lp-totals">
      <div><dt>Armaturen en lampen</dt><dd>{num.format(t.fixtures)}</dd></div>
      <div><dt>Totaal vermogen</dt><dd>{num.format(t.watt)} W</dd></div>
      <div><dt>Stroomkosten per jaar</dt><dd>{eur0.format(t.costPerYear)}</dd></div>
      {t.savingPerYear !== null && t.savingPerYear > 0 && <div><dt>Besparing per jaar</dt><dd>{eur0.format(t.savingPerYear)}<small> · {num.format(t.kwhSavedPerYear ?? 0)} kWh</small></dd></div>}
      {t.paybackYears != null && <div><dt>Terugverdientijd</dt><dd>{dec1.format(t.paybackYears)} jaar</dd></div>}
    </dl>
  );
}

/** Koppeling met de energiebesparingsplicht: LED met een terugverdientijd tot 5 jaar is daar een verplichte maatregel. */
export function EbpNote({ plan }: { plan: Plan }) {
  const y = plan.totals.paybackYears;
  if (y == null) return null;
  return (
    <p className={`lp-ebp${y <= 5 ? " is-ok" : ""}`}>
      {y <= 5 ? (
        <>
          <strong>Terugverdientijd binnen 5 jaar.</strong> Valt uw bedrijf onder de{" "}
          <Link href="/energiebesparingsplicht/">energiebesparingsplicht</Link>, dan is deze overstap een maatregel die u moet nemen.
        </>
      ) : (
        <>
          De terugverdientijd is langer dan 5 jaar. Lees bij de <Link href="/energiebesparingsplicht/">energiebesparingsplicht</Link> wanneer
          verlichting toch verplicht is.
        </>
      )}
    </p>
  );
}

/** Kop die alleen in de PDF (afdruk) verschijnt. */
export function PrintHeader({ title, sub }: { title: string; sub?: string }) {
  const date = new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="print-only lp-print-head">
      <div className="lp-print-head__brand">
        <Mark size={36} />
        <span>Lampenwijzer<span className="logo__tld">.nl</span></span>
      </div>
      <div>
        <strong>{title}</strong>
        <span>{sub ?? `Indicatief lichtplan · ${date}`}</span>
      </div>
    </div>
  );
}

/** De uitgangspunten van de berekening: wat een lichtadviseur of installateur wil kunnen controleren. */
export function Method({ plan, kwhPrice, current }: { plan: Plan; kwhPrice?: number; current?: string }) {
  const cur = CURRENT_SYSTEMS.find((c) => c.key === current);
  return (
    <details className="lp-method" open>
      <summary>Uitgangspunten van de berekening</summary>
      <ul>
        <li><strong>Norm:</strong> NEN-EN 12464-1:2021, verlichting van werkplekken binnen. Per ruimte de eisen voor verlichtingssterkte (Ēm), gelijkmatigheid (U0), verblinding (UGR) en kleurweergave (Ra).</li>
        <li><strong>Methode:</strong> lumenmethode voor het aantal armaturen, regelmatig raster met maximale onderlinge afstand van 1,0 tot 1,5 × de nuttige hoogte, en een puntberekening (direct licht) voor gelijkmatigheid en werkplekken.</li>
        {plan.rooms.some((r) => r.install?.obstacles) && <li><strong>Muren en objecten:</strong> ingetekende muren, kasten en stellingen houden het directe licht tegen tot hun hoogte. Punten onder een object tellen niet mee; het gemiddelde zakt naar rato van het tegengehouden licht.</li>}
        <li><strong>Rekenraster:</strong> op werkvlakhoogte (0,75 m kantoor, 0,85 m werkplaats, vloer bij opslag en verkeersruimtes), met een randzone van 0,5 m.</li>
        <li><strong>Onderhoudsfactor:</strong> {dec2.format(maintenance(false))} voor schone ruimtes, {dec2.format(maintenance(true))} voor werkplaatsen, productie en parkeergarages.</li>
        <li><strong>Reflecties:</strong> 70/50/20 (plafond/wand/vloer) in kantoren, 50/30/20 in industriële ruimtes.</li>
        <li><strong>Verbruik:</strong> branduren per ruimtesoort (bijvoorbeeld 2.500 uur voor kantoor, 3.500 uur voor orderpicking){kwhPrice ? `, stroomprijs € ${dec2.format(kwhPrice)} per kWh excl. btw` : ""}.</li>
        {cur?.eff && <li><strong>Besparing:</strong> vergeleken met de huidige verlichting ({cur.label.toLowerCase()}, circa {cur.eff} lm/W inclusief voorschakelapparaat en armatuur) bij dezelfde hoeveelheid licht.</li>}
        {plan.totals.paybackYears != null && <li><strong>Terugverdientijd:</strong> materiaalkosten excl. btw gedeeld door de besparing per jaar, zonder installatiekosten.</li>}
      </ul>
    </details>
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
              <td>
                {r.targetLux} lux
                {detail && r.u0Target != null && (
                  <span className="lp-muted lp-norm"><br />U0 ≥ {dec2.format(r.u0Target)} · UGR ≤ {r.ugrMax} · Ra ≥ {r.raMin}</span>
                )}
              </td>
              <td>
                {r.mode === "ombouwen" ? (
                  <>Ombouw: {r.count} LED-lampen</>
                ) : r.achievedLux !== null ? (
                  <>
                    <span className={r.achievedLux >= r.targetLux ? "lp-ok" : "lp-low"}>{r.achievedLux >= r.targetLux ? "✓" : "!"}</span>{" "}
                    {detail ? `${r.achievedLux} lux, ${r.count} stuks` : "voldoet aan de norm"}
                    {detail && r.uniformity != null && (
                      <span className="lp-muted lp-norm">
                        <br />U0 {dec2.format(r.uniformity)}
                        {r.ugrOk != null && <> · {r.ugrOk ? `UGR ≤ ${r.ugrMax} ✓` : "UGR hoger dan 19"}</>}
                      </span>
                    )}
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
                {!l.onRequest && l.inStock === false && <span className="lp-tag">levertijd op aanvraag</span>}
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

/** Installatie per ruimte: kabelgoot, schakelgroepen, stopcontacten. Alleen als de bezoeker die intekende. */
export function Installation({ plan }: { plan: Plan }) {
  const rows = plan.rooms.filter((r) => r.install && (r.install.trayCableMeters !== null || r.install.switches.length || r.install.sockets));
  if (!rows.length) return null;
  return (
    <>
      <h3>Installatie</h3>
      <div className="lp-table-wrap">
        <table className="lp-table">
          <thead>
            <tr>
              <th scope="col">Ruimte</th>
              <th scope="col">Kabelgoot</th>
              <th scope="col">Schakelgroepen</th>
              <th scope="col">Stopcontacten</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const i = r.install!;
              return (
                <tr key={r.roomId}>
                  <td><strong>{r.name}</strong></td>
                  <td>
                    {i.trayCableMeters === null
                      ? "–"
                      : <>{i.onTray} van {r.count} aan de goot{i.trayCableMeters > 0 && <span className="lp-muted"><br />ca. {num.format(i.trayCableMeters)} m kabel van goot naar armatuur</span>}</>}
                  </td>
                  <td>{i.switches.length ? i.switches.map((s) => `${s.label}: ${s.fixtures}`).join(", ") : "–"}</td>
                  <td>{i.sockets || "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="lp-muted lp-small">Kabellengte horizontaal gemeten, zonder afdaling en aansluiting. Schakelgroepen: elk armatuur bij de dichtstbijzijnde schakelaar; de installateur bepaalt de definitieve indeling.</p>
    </>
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
