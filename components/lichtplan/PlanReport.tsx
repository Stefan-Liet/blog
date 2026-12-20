import type { ReactNode } from "react";
import Link from "next/link";
import fixturesData from "@/content/fixtures.json";
import { trust } from "@/lib/site";
import { CURRENT_SYSTEMS, RAIL_COLORS, RAIL_SPOTS, maintenance } from "@/lib/lichtplan/norms";
import type { Plan, RailStyle, RoomResult } from "@/lib/lichtplan/types";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const eur0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Wat LED scheelt ten opzichte van conventionele verlichting met dezelfde lichtopbrengst. */
export function ledGain(plan: Plan) {
  const conv = plan.totals.conventionalKwhPerYear ?? null;
  const kwh = conv === null ? 0 : Math.max(0, conv - plan.totals.kwhPerYear);
  const price = plan.totals.kwhPerYear > 0 ? plan.totals.costPerYear / plan.totals.kwhPerYear : 0;
  return { conv, kwh, eur: kwh * price };
}

export function PlanTotals({ plan }: { plan: Plan }) {
  const t = plan.totals;
  return (
    <dl className="lp-totals">
      <div><dt>Armaturen en lampen</dt><dd>{num.format(t.fixtures)}</dd></div>
      <div><dt>Totaal vermogen</dt><dd>{num.format(t.watt)} W</dd></div>
      <div><dt>Stroomkosten per jaar</dt><dd>{eur0.format(t.costPerYear)}</dd></div>
      {t.savingPerYear !== null && t.savingPerYear > 0 && <div><dt>Besparing per jaar</dt><dd>{eur0.format(t.savingPerYear)}<small> · {num.format(t.kwhSavedPerYear ?? 0)} kWh</small></dd></div>}
      {!(t.savingPerYear != null && t.savingPerYear > 0) && ledGain(plan).kwh > 0 && <div><dt>Voordeel van LED per jaar</dt><dd>{eur0.format(ledGain(plan).eur)}<small> · {num.format(ledGain(plan).kwh)} kWh</small></dd></div>}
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

/* ------------------------------------------------------------------------------------------------
 * Het lichtplan als document: op het scherm na het invullen van de gegevens, op de planpagina en als PDF
 * (afdrukken). Opbouw zoals een adviesrapport: kop met gegevens, inleiding, genummerde hoofdstukken.
 * ---------------------------------------------------------------------------------------------- */

type DocProps = {
  plan: Plan;
  company: string;
  contact?: string;
  date: string;
  reference?: string;
  kwhPrice?: number;
  kelvin?: number;
  current?: string;
  /** Gekozen kleur en spot voor railverlichting. */
  rail?: RailStyle;
  /** De plattegrond met armaturen (PlanCanvas). */
  canvas: ReactNode;
};

const exVat = (incl: number | null) => (incl === null ? null : incl / 1.21);
const KELVIN_LABEL: Record<number, string> = { 3000: "3000 K (warm wit)", 4000: "4000 K (neutraal wit)", 5000: "5000 K (koel wit)", 6500: "6500 K (daglicht)" };

function Chapter({ n, title, children, id }: { n: number; title: string; children: ReactNode; id?: string }) {
  return (
    <section className="lp-doc__chapter" id={id}>
      <h2><span className="lp-doc__num">{n}</span>{title}</h2>
      {children}
    </section>
  );
}

export function PlanDocument({ plan, company, contact, date, reference, kwhPrice, kelvin, current, rail, canvas }: DocProps) {
  const railStyle: RailStyle = rail ?? { color: "wit", spot: "basis" };
  const t = plan.totals;
  const area = plan.rooms.reduce((s, r) => s + r.area, 0);
  const newRooms = plan.rooms.filter((r) => r.mode === "nieuw" && r.achievedLux !== null);
  const meets = newRooms.filter((r) => (r.achievedLux ?? 0) >= r.targetLux).length;
  const options = plan.rooms.filter((r) => r.option);
  const upgrades = plan.rooms.filter((r) => r.upgrade);
  const gain = ledGain(plan);
  const install = plan.rooms.some((r) => r.install && (r.install.trayCableMeters !== null || r.install.switches.length || r.install.sockets));
  // Gelijke aandachtspunten in meerdere ruimtes één keer noemen, met de ruimtes ervoor.
  const noteMap = new Map<string, string[]>();
  for (const r of plan.rooms) for (const w of new Set(r.warnings)) noteMap.set(w, [...(noteMap.get(w) ?? []), r.name]);
  const notes = [...noteMap].map(([w, rooms]) => ({ room: rooms.join(", "), w }));
  const onRequestRooms = plan.rooms.filter((r) => r.sourcing && r.sourcing !== "assortiment");
  const kinds = new Set(plan.rooms.map((r) => FIXTURE_KIND[r.fixture?.id ?? ""]).filter(Boolean) as string[]);
  let n = 0;

  return (
    <article className="lp-doc">
      <header className="lp-doc__head">
        <div className="lp-doc__brand">
          <img src="/brand/lampenwijzer-logo-default.svg" alt="Lampenwijzer.nl" width={250} height={40} className="lp-doc__logo" />
          <span className="lp-doc__brandsub">Lichtadvies in samenwerking met Lampgoedkoop Pro</span>
        </div>
        <dl className="lp-doc__meta">
          <div><dt>Opdrachtgever</dt><dd>{company || "–"}</dd></div>
          {contact && <div><dt>Contactpersoon</dt><dd>{contact}</dd></div>}
          <div><dt>Datum</dt><dd>{date}</dd></div>
          {reference && <div><dt>Referentie</dt><dd>{reference}</dd></div>}
        </dl>
      </header>

      <div className="lp-doc__title">
        <p className="lp-doc__kind">Indicatief lichtplan</p>
        <h1>{company ? `Verlichting ${company}` : "Uw lichtplan"}</h1>
      </div>

      <div className="lp-doc__intro">
        <p>
          Dit lichtplan geeft een onderbouwd eerste ontwerp voor de verlichting van {plan.rooms.length === 1 ? "de ruimte" : `${plan.rooms.length} ruimtes`} met
          een totale oppervlakte van {num.format(area)} m². Per ruimte is bepaald hoeveel licht nodig is volgens de Europese norm voor
          werkplekverlichting, NEN-EN 12464-1, en welke armaturen dat licht leveren met zo weinig mogelijk energie. U vindt hierin
          de plattegrond met de positie van elk armatuur, de onderbouwing per ruimte en een offerte die u direct kunt bespreken.
        </p>
      </div>

      <dl className="lp-doc__highlights">
        <div><dt>Armaturen</dt><dd>{num.format(t.fixtures)}<small>en lampen</small></dd></div>
        <div><dt>Investering</dt><dd>{eur0.format(t.priceExcl)}<small>materiaal, excl. btw</small></dd></div>
        {gain.kwh > 0 && <div><dt>Voordeel van LED</dt><dd>{eur0.format(gain.eur)}<small>per jaar aan stroom</small></dd></div>}
        {newRooms.length > 0 && <div><dt>Voldoet aan de norm</dt><dd>{meets} van {newRooms.length}<small>{newRooms.length === 1 ? "ruimte" : "ruimtes"}, NEN-EN 12464-1</small></dd></div>}
      </dl>

      <Chapter n={++n} title="Samenvatting">
        <p>
          {newRooms.length > 0 && (
            <>
              In {meets === newRooms.length ? "alle" : `${meets} van de ${newRooms.length}`} {newRooms.length === 1 ? "ruimte" : "ruimtes"} met
              een nieuw ontwerp haalt het plan de verlichtingssterkte die de norm vraagt.{" "}
            </>
          )}
          Het plan omvat {num.format(t.fixtures)} armaturen en lampen met samen {num.format(t.watt)} watt.
          {gain.kwh > 0 && gain.conv !== null && (
            <>
              {" "}Door voor LED te kiezen verbruikt de verlichting ongeveer {num.format(t.kwhPerYear)} kWh per jaar. Met conventionele
              verlichting, zoals TL-armaturen of halogeenspots, was dat bij dezelfde hoeveelheid licht circa {num.format(gain.conv)} kWh
              geweest. Dat is elk jaar {num.format(gain.kwh)} kWh minder, ongeveer {eur0.format(gain.eur)} aan stroomkosten.
            </>
          )}
        </p>
        <table className="lp-doc__figures">
          <tbody>
            <tr><th scope="row">Armaturen en lampen</th><td>{num.format(t.fixtures)}</td></tr>
            <tr><th scope="row">Geïnstalleerd vermogen</th><td>{num.format(t.watt)} W</td></tr>
            <tr><th scope="row">Verbruik per jaar</th><td>{num.format(t.kwhPerYear)} kWh</td></tr>
            <tr><th scope="row">Stroomkosten per jaar</th><td>{eur0.format(t.costPerYear)}{kwhPrice ? <span className="lp-muted"> bij € {dec2.format(kwhPrice)} per kWh</span> : null}</td></tr>
            {gain.conv !== null && gain.kwh > 0 && <tr><th scope="row">Verbruik met conventionele verlichting</th><td>{num.format(gain.conv)} kWh per jaar</td></tr>}
            {gain.kwh > 0 && <tr><th scope="row">Voordeel van LED per jaar</th><td>{eur0.format(gain.eur)} ({num.format(gain.kwh)} kWh)</td></tr>}
            {t.savingPerYear != null && t.savingPerYear > 0 && <tr><th scope="row">Besparing t.o.v. uw opgegeven verlichting</th><td>{eur0.format(t.savingPerYear)} per jaar ({num.format(t.kwhSavedPerYear ?? 0)} kWh)</td></tr>}
            {t.paybackYears != null && <tr><th scope="row">Terugverdientijd</th><td>{dec1.format(t.paybackYears)} jaar</td></tr>}
            <tr><th scope="row">Indicatieve investering materiaal</th><td>{eur.format(t.priceExcl)} excl. btw{t.hasOnRequest ? <span className="lp-muted">, zonder posten op aanvraag</span> : null}</td></tr>
          </tbody>
        </table>
        <EbpNote plan={plan} />
      </Chapter>

      <Chapter n={++n} title="Plattegrond met armaturen">
        <p>De plattegrond toont de ruimtes zoals u ze heeft ingetekend, met de voorgestelde positie van elk armatuur. Werkplekken en objecten die licht tegenhouden zijn meegenomen in de berekening.</p>
        <div className="lp-doc__figure">{canvas}</div>
        {kinds.size > 0 && (
          <ul className="lp-doc__legend" aria-label="Legenda">
            {[...kinds].filter((k, i, all) => all.findIndex((o) => (LEGEND[o] ?? o) === (LEGEND[k] ?? k)) === i).map((k) => <li key={k}><LegendMark kind={k} /> {LEGEND[k] ?? k}</li>)}
          </ul>
        )}
      </Chapter>

      <Chapter n={++n} title="Resultaten per ruimte">
        <p>
          De norm stelt per soort ruimte eisen aan de gemiddelde verlichtingssterkte (Ēm), de gelijkmatigheid (U0), de verblinding (UGR) en de
          kleurweergave (Ra). Hieronder staan de eisen naast de berekende waarden. De begrippen staan uitgelegd onder Begrippen, achter in dit plan.
        </p>
        <div className="lp-table-wrap">
          <table className="lp-doc__table">
            <thead>
              <tr>
                <th scope="col">Ruimte</th>
                <th scope="col" className="lp-num">m²</th>
                <th scope="col" className="lp-num">Ēm eis</th>
                <th scope="col" className="lp-num">Ēm berekend</th>
                <th scope="col" className="lp-num">U0 eis</th>
                <th scope="col" className="lp-num">U0 berekend</th>
                <th scope="col" className="lp-num">UGR max.</th>
                <th scope="col" className="lp-nowrap">Voldoet</th>
              </tr>
            </thead>
            <tbody>
              {plan.rooms.map((r) => (
                <tr key={r.roomId}>
                  <td><strong>{r.name}</strong><br /><span className="lp-muted">{r.typeLabel}</span></td>
                  <td className="lp-num">{num.format(r.area)}</td>
                  <td className="lp-num">{r.targetLux} lx</td>
                  <td className="lp-num">{r.achievedLux !== null ? `${r.achievedLux} lx` : r.mode === "ombouwen" ? "ombouw" : "–"}</td>
                  <td className="lp-num">{r.u0Target != null ? dec2.format(r.u0Target) : "–"}</td>
                  <td className="lp-num">{r.uniformity != null ? dec2.format(r.uniformity) : "–"}</td>
                  <td className="lp-num">{r.ugrMax}</td>
                  <td className="lp-nowrap">{verdict(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>Gekozen armaturen per ruimte</h3>
        <div className="lp-table-wrap">
          <table className="lp-doc__table">
            <thead>
              <tr>
                <th scope="col">Ruimte</th>
                <th scope="col">Armatuur</th>
                <th scope="col" className="lp-num">Aantal</th>
                <th scope="col" className="lp-num">Vermogen</th>
                <th scope="col" className="lp-num">kWh per jaar</th>
              </tr>
            </thead>
            <tbody>
              {plan.rooms.map((r) => (
                <tr key={r.roomId}>
                  <td>{r.name}</td>
                  <td>
                    {r.fixture?.name ?? "Maatwerk; de specialist neemt contact met u op"}
                    {r.sourcing === "op-aanvraag-wens" && <span className="lp-muted"><br />Op aanvraag, op uw verzoek</span>}
                    {r.sourcing === "op-aanvraag-techniek" && <span className="lp-muted"><br />Op aanvraag, technisch noodzakelijk</span>}
                  </td>
                  <td className="lp-num">{r.count}</td>
                  <td className="lp-num">{num.format(r.watt)} W</td>
                  <td className="lp-num">{num.format(r.kwhPerYear)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {onRequestRooms.length > 0 && (
          <p className="lp-small">
            {onRequestRooms.map((r) => r.name).join(", ")}: hier adviseren we een armatuur dat niet in onze webshop staat.
            Prijs en levertijd ontvangt u bij de definitieve offerte.
          </p>
        )}
      </Chapter>

      {(upgrades.length > 0 || options.length > 0) && (
        <Chapter n={++n} title="Opties">
          <p>
            Naast het basisplan zijn er uitvoeringen die een ruimte een verzorgder of flexibeler uitstraling geven. Ze komen allemaal uit
            ons eigen assortiment en zijn niet opgenomen in de totalen en de offerte.
          </p>
          {upgrades.length > 0 && (
            <>
              <h3 className="lp-doc__h3">Fraaiere uitvoering</h3>
              <p>
                Het plan gaat uit van de armaturen die aan de norm voldoen en over vijf jaar het voordeligst zijn, aanschaf en stroom samen. In ruimtes waar mensen werken of bezoekers ontvangen,
                kiest u misschien liever voor een verzorgder beeld. Deze uitvoering haalt dezelfde norm, met armaturen uit ons assortiment.
              </p>
              <div className="lp-table-wrap">
                <table className="lp-doc__table">
                  <thead>
                    <tr>
                      <th scope="col">Ruimte</th>
                      <th scope="col">Uitvoering</th>
                      <th scope="col" className="lp-num">Aantal</th>
                      <th scope="col" className="lp-num">Ēm berekend</th>
                      <th scope="col" className="lp-num">Materiaal excl. btw</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upgrades.map((r) => {
                      const u = r.upgrade!;
                      return (
                        <tr key={r.roomId}>
                          <td>{r.name}</td>
                          <td className="lp-doc__prod">
                            {u.image && <img src={u.image} alt="" width={40} height={40} />}
                            <span>{u.label}<span className="lp-muted"><br />{u.fixtureName}{u.preference === "rail" ? ` | ${RAIL_COLORS[railStyle.color].toLowerCase()}, ${RAIL_SPOTS[railStyle.spot]}` : ""}</span></span>
                          </td>
                          <td className="lp-num">{u.count}</td>
                          <td className="lp-num">{u.achievedLux} lx</td>
                          <td className="lp-num">{u.onRequest ? "op aanvraag" : eur.format(u.priceExcl)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="lp-small lp-muted">Laat het de specialist weten als u ervoor kiest; we passen de offerte dan aan.</p>
            </>
          )}
          {options.length > 0 && (
            <>
              <h3 className="lp-doc__h3">Railverlichting</h3>
              <p>
                Railverlichting geeft een ruimte een verzorgde, flexibele uitstraling. De spots klikken op een stroomrail en zijn te verschuiven
                en te richten, zodat u producten, een balie of een tafel gericht kunt aanlichten. Rails en spots zijn er in wit en zwart, met
                verschillende railspots. We rekenen met de Lighto 1-fase rail van 1 meter met voeding in {RAIL_COLORS[railStyle.color].toLowerCase()} en twee
                spots per rail: {RAIL_SPOTS[railStyle.spot]} in {RAIL_COLORS[railStyle.color].toLowerCase()}, met een Lighto LED-spot van 4 W (345 lumen).
              </p>
              <div className="lp-table-wrap">
                <table className="lp-doc__table">
                  <thead>
                    <tr>
                      <th scope="col">Ruimte</th>
                      <th scope="col">Toepassing</th>
                      <th scope="col" className="lp-num">Rails</th>
                      <th scope="col" className="lp-num">Spots</th>
                      <th scope="col" className="lp-num">Ēm berekend</th>
                      <th scope="col" className="lp-num">Materiaal excl. btw</th>
                    </tr>
                  </thead>
                  <tbody>
                    {options.map((r) => {
                      const o = r.option!;
                      return (
                        <tr key={r.roomId}>
                          <td>{r.name}</td>
                          <td>{o.role === "alternatief" ? "In plaats van het hoofdplan; haalt de norm" : "Als sfeer- en accentlicht naast het hoofdplan"}</td>
                          <td className="lp-num">{o.count}</td>
                          <td className="lp-num">{o.count * 2}</td>
                          <td className="lp-num">{o.achievedLux !== null ? `${o.achievedLux} lx` : "–"}</td>
                          <td className="lp-num">{eur.format(o.priceExcl)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="lp-small lp-muted">
                Bij aanvulling rekenen we één rail van 1 meter per circa 12 m².
                Rails zijn te koppelen tot langere lijnen; de specialist werkt de indeling uit als u voor deze optie kiest.
              </p>
            </>
          )}
        </Chapter>
      )}

      <Chapter n={++n} title="Offerte" id="offerte">
        <div className="lp-doc__offer">
          <div className="lp-doc__offerhead">
            <img className="lp-doc__offer-logo" src="/brand/lampgoedkoop-professional.png" alt="Lampgoedkoop Professional" width={181} height={34} />
            <div>
              <p className="lp-doc__offerkind">Indicatieve offerte</p>
              <p className="lp-muted">Voor {company || "u"}{reference ? `, referentie ${reference}` : ""}, {date}</p>
            </div>
          </div>
          <p>
            Lampgoedkoop Pro levert alle producten in dit plan. Hieronder staan ze met artikelnummer, aantal en prijs excl. btw.
            Voor projecten maken we graag een scherpe projectprijs.
          </p>
          <div className="lp-table-wrap">
            <table className="lp-doc__table lp-doc__products">
              <thead>
                <tr>
                  <th scope="col">Artikelnummer</th>
                  <th scope="col">Product</th>
                  <th scope="col" className="lp-num">Aantal</th>
                  <th scope="col" className="lp-num">Prijs per stuk</th>
                  <th scope="col" className="lp-num">Totaal</th>
                  <th scope="col">Levering</th>
                </tr>
              </thead>
              <tbody>
                {plan.lines.map((l, i) => {
                  const unit = exVat(l.unitPrice);
                  return (
                    <tr key={i}>
                      <td className="lp-doc__sku">{l.sku ?? "–"}</td>
                      <td className="lp-doc__prod">
                        {l.image ? <img src={l.image} alt="" width={40} height={40} /> : <span className="lp-doc__noimg" aria-hidden="true" />}
                        <span>{l.url ? <a href={l.url} target="_blank" rel="noopener">{l.name}</a> : l.name}</span>
                      </td>
                      <td className="lp-num">{num.format(l.qty)}</td>
                      <td className="lp-num">{unit !== null ? eur.format(unit) : "op aanvraag"}</td>
                      <td className="lp-num">{unit !== null ? eur.format(unit * l.qty) : "op aanvraag"}</td>
                      <td>{l.onRequest || l.unitPrice === null ? "Op aanvraag" : l.inStock === false ? "Levertijd op aanvraag" : "Uit voorraad"}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={4}>Totaal excl. btw{t.hasOnRequest ? ", zonder posten op aanvraag" : ""}</th>
                  <td className="lp-num"><strong>{eur.format(t.priceExcl)}</strong></td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="lp-small lp-muted">
            {t.priceExcl > 100 ? "Verzending is inbegrepen. Exclusief installatie en bekabeling." : "Exclusief verzendkosten, installatie en bekabeling."}{" "}
            Prijzen zijn de webshopprijzen van {fetchedAt ?? "de dag van berekening"}, excl. btw. De definitieve offerte bevat uw projectprijs.
          </p>
          <div className="lp-doc__why">
            <p className="lp-doc__whytitle">Waarom Lampgoedkoop Pro</p>
            <dl>
              {trust.facts.map((f) => (
                <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </Chapter>

      {install && (
        <Chapter n={++n} title="Installatie">
          <InstallTable plan={plan} />
        </Chapter>
      )}

      {notes.length > 0 && (
        <Chapter n={++n} title="Aandachtspunten">
          <ul className="lp-doc__list">
            {notes.map((x, i) => <li key={i}><strong>{x.room}.</strong> {x.w}</li>)}
          </ul>
        </Chapter>
      )}

      <Chapter n={++n} title="Uitgangspunten en rekenmethode">
        <MethodList plan={plan} kwhPrice={kwhPrice} kelvin={kelvin} current={current} />
      </Chapter>

      <Chapter n={++n} title="Begrippen">
        <dl className="lp-doc__glossary">
          {GLOSSARY.map(([term, text]) => (
            <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </Chapter>

      <Chapter n={++n} title="Vervolg">
        <ol className="lp-doc__list">
          <li>Een specialist van Lampgoedkoop Pro controleert dit plan, meestal binnen één werkdag.</li>
          <li>U ontvangt een definitieve offerte met projectprijzen. Wilt u de berekening laten bevestigen met fotometrische gegevens van de fabrikant, dan maken we die erbij.</li>
          <li>Na akkoord leveren we uit voorraad; producten op aanvraag volgen met de afgesproken levertijd.</li>
        </ol>
        <p className="lp-small lp-muted">
          Dit is een indicatief lichtplan, berekend met de lumenmethode en een puntberekening van het directe licht volgens de eisen uit
          NEN-EN 12464-1. Het vervangt geen lichtberekening met fotometrische bestanden. Aan dit document kunnen geen rechten worden ontleend.
        </p>
      </Chapter>
    </article>
  );
}

function verdict(r: RoomResult) {
  if (r.mode === "ombouwen") return "Ombouw";
  if (r.achievedLux === null) return "Maatwerk";
  const lux = r.achievedLux >= r.targetLux;
  const u0 = r.uniformity == null || r.u0Target == null || r.uniformity >= r.u0Target * 0.9;
  const ugr = r.ugrOk !== false;
  if (lux && u0 && ugr) return "Ja";
  if (lux && !ugr) return "Ja, behalve UGR";
  if (lux) return "Ja, gelijkmatigheid krap";
  return "Nee";
}

function InstallTable({ plan }: { plan: Plan }) {
  const rows = plan.rooms.filter((r) => r.install && (r.install.trayCableMeters !== null || r.install.switches.length || r.install.sockets));
  return (
    <>
      <div className="lp-table-wrap">
        <table className="lp-doc__table">
          <thead>
            <tr>
              <th scope="col">Ruimte</th>
              <th scope="col">Kabelgoot</th>
              <th scope="col">Schakelgroepen</th>
              <th scope="col" className="lp-num">Stopcontacten</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const i = r.install!;
              return (
                <tr key={r.roomId}>
                  <td>{r.name}</td>
                  <td>
                    {i.trayCableMeters === null
                      ? "–"
                      : <>{i.onTray} van {r.count} aan de goot{i.trayCableMeters > 0 && <span className="lp-muted"><br />ca. {num.format(i.trayCableMeters)} m kabel van goot naar armatuur</span>}</>}
                  </td>
                  <td>{i.switches.length ? i.switches.map((s) => `${s.label}: ${s.fixtures}`).join(", ") : "–"}</td>
                  <td className="lp-num">{i.sockets || "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="lp-small lp-muted">Kabellengte horizontaal gemeten, zonder afdaling en aansluiting. Elk armatuur is ingedeeld bij de dichtstbijzijnde schakelaar; de installateur bepaalt de definitieve indeling.</p>
    </>
  );
}

function MethodList({ plan, kwhPrice, kelvin, current }: { plan: Plan; kwhPrice?: number; kelvin?: number; current?: string }) {
  const cur = CURRENT_SYSTEMS.find((c) => c.key === current);
  return (
    <dl className="lp-doc__glossary">
      <div><dt>Norm</dt><dd>NEN-EN 12464-1:2021, verlichting van werkplekken binnen. Per ruimte de eisen voor verlichtingssterkte, gelijkmatigheid, verblinding en kleurweergave.</dd></div>
      <div><dt>Methode</dt><dd>Lumenmethode voor het aantal armaturen, een regelmatig raster met een onderlinge afstand van ten hoogste 1,0 tot 1,5 keer de nuttige hoogte, en een puntberekening van het directe licht voor gelijkmatigheid en werkplekken.</dd></div>
      {plan.rooms.some((r) => r.install?.obstacles) && <div><dt>Muren en objecten</dt><dd>Ingetekende muren, kasten en stellingen houden het directe licht tegen tot hun hoogte. Punten onder een object tellen niet mee.</dd></div>}
      <div><dt>Rekenvlak</dt><dd>Op werkvlakhoogte: 0,75 m in kantoren, 0,85 m in werkplaatsen, de vloer bij opslag en verkeersruimtes. Randzone 0,5 m.</dd></div>
      <div><dt>Onderhoudsfactor</dt><dd>{dec2.format(maintenance(false))} voor schone ruimtes, {dec2.format(maintenance(true))} voor werkplaatsen, productie en parkeergarages.</dd></div>
      <div><dt>Reflecties</dt><dd>Plafond, wand en vloer 70/50/20 procent in kantoren en 50/30/20 procent in industriële ruimtes.</dd></div>
      {kelvin && <div><dt>Lichtkleur</dt><dd>{KELVIN_LABEL[kelvin] ?? `${kelvin} K`}, zoals gekozen. Is een product niet in deze kleur leverbaar, dan staat dat bij de aandachtspunten.</dd></div>}
      <div><dt>Verbruik</dt><dd>Branduren per soort ruimte, bijvoorbeeld 2.500 uur per jaar voor een kantoor{kwhPrice ? `, en een stroomprijs van € ${dec2.format(kwhPrice)} per kWh excl. btw` : ""}.</dd></div>
      <div><dt>Voordeel van LED</dt><dd>Vergeleken met conventionele verlichting met dezelfde lichtstroom: circa 48 lumen per watt voor TL- en PL-armaturen, 50 voor HPI-halarmaturen en 12 voor halogeenspots, inclusief voorschakelapparaat en armatuur.</dd></div>
      {cur?.eff && <div><dt>Besparing</dt><dd>Vergeleken met de verlichting die u opgaf ({cur.label.toLowerCase()}, circa {cur.eff} lumen per watt) bij dezelfde hoeveelheid licht.</dd></div>}
      {plan.totals.paybackYears != null && <div><dt>Terugverdientijd</dt><dd>Materiaalkosten excl. btw gedeeld door de besparing per jaar, zonder installatiekosten.</dd></div>}
    </dl>
  );
}

const GLOSSARY: [string, string][] = [
  ["Verlichtingssterkte (lux, lx)", "De hoeveelheid licht die op een vlak valt: lumen per vierkante meter. Ēm is het gemiddelde over het werkvlak dat de norm minimaal vraagt gedurende de hele levensduur."],
  ["Lichtstroom (lumen, lm)", "De totale hoeveelheid licht die een lamp of armatuur uitstraalt."],
  ["Gelijkmatigheid (U0)", "De laagste verlichtingssterkte gedeeld door de gemiddelde. Bij 0,60 krijgt het donkerste punt 60 procent van het gemiddelde. Hoe hoger, hoe rustiger het licht."],
  ["Verblinding (UGR)", "Unified Glare Rating: een maat voor hinderlijke verblinding door armaturen in het gezichtsveld. Lager is beter. Voor beeldschermwerk is 19 het maximum."],
  ["Kleurweergave (Ra)", "Hoe natuurlijk kleuren eruitzien onder de verlichting, op een schaal tot 100. Voor kantoren en winkels is minimaal 80 de eis."],
  ["Kleurtemperatuur (kelvin, K)", "De kleur van het licht: 3000 K is warm wit, 4000 K neutraal wit en 6500 K koel daglicht."],
  ["Onderhoudsfactor", "Correctie voor lichtafname door veroudering en vervuiling. Het plan rekent met het licht dat na jaren gebruik nog over is."],
  ["Werkvlak", "De hoogte waarop het licht wordt berekend, bijvoorbeeld de hoogte van een bureau (0,75 m)."],
  ["IP-waarde", "Bescherming tegen stof (eerste cijfer) en water (tweede cijfer). IP65 is stofdicht en bestand tegen waterstralen, geschikt voor vochtige en stoffige ruimtes."],
  ["Lumenmethode", "Rekenmethode die uit oppervlakte, gewenste verlichtingssterkte, lichtstroom per armatuur en benuttingsfactor het benodigde aantal armaturen bepaalt."],
  ["Geïnstalleerd vermogen", "Het totale elektrische vermogen van alle armaturen samen, in watt. Vermenigvuldigd met de branduren geeft dit het verbruik in kWh."],
  ["Railverlichting (1-fase)", "Een stroomrail op 230 volt waarop spots worden geklikt. Alle spots op de rail schakelen tegelijk en zijn verschuifbaar en richtbaar."],
  ["Conventionele verlichting", "Verlichting van vóór LED: TL- en PL-lampen, halogeen en hogedruklampen zoals HPI. Die geven per watt veel minder licht dan LED."],
  ["Op aanvraag", "Een product dat (nog) niet in de webshop staat. Prijs en levertijd ontvangt u bij de definitieve offerte."],
];

const LEGEND: Record<string, string> = {
  paneel: "LED-paneel",
  downlight: "Downlight of inbouwspot",
  spot: "Downlight of inbouwspot",
  waterdicht: "Lijnarmatuur (TL-armatuur of lichtlijn)",
  lichtlijn: "Lijnarmatuur (TL-armatuur of lichtlijn)",
  highbay: "Highbay (halverlichting)",
  rail: "Rail van 1 meter met twee spots",
};

const FIXTURE_KIND: Record<string, string> = Object.fromEntries((fixturesData.fixtures as { id: string; kind: string }[]).map((f) => [f.id, f.kind]));
const fetchedAt = (fixturesData as { fetchedAt?: string }).fetchedAt
  ? new Date((fixturesData as { fetchedAt: string }).fetchedAt).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })
  : null;

function LegendMark({ kind }: { kind: string }) {
  const s = { fill: "#fff6dc", stroke: "#0e2330", strokeWidth: 1.2 };
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true" className="lp-doc__mark">
      {kind === "paneel" && <rect x="5" y="1" width="12" height="12" {...s} />}
      {(kind === "waterdicht" || kind === "lichtlijn") && <rect x="1" y="5" width="20" height="4" rx="2" {...s} />}
      {kind === "highbay" && <><circle cx="11" cy="7" r="6" {...s} /><circle cx="11" cy="7" r="2" fill="#0e2330" /></>}
      {kind === "rail" && <><rect x="1" y="6" width="20" height="2" fill="#0e2330" /><circle cx="6" cy="7" r="3" {...s} /><circle cx="16" cy="7" r="3" {...s} /></>}
      {(kind === "downlight" || kind === "spot") && <circle cx="11" cy="7" r="4" {...s} />}
    </svg>
  );
}
