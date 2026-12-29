import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LichtplanTool } from "@/components/lichtplan/Tool";
import { TermLinks } from "@/components/TermLinks";
import { MaatwerkForm } from "@/components/MaatwerkForm";
import { TrustBar } from "@/components/TrustBar";
import { WhitepaperCta } from "@/components/WhitepaperCta";
import { CURRENT_SYSTEMS, roomType } from "@/lib/lichtplan/norms";
import { photos } from "@/lib/images";
import { SECTORS, sectorBySlug, sectorExample as example, sectorLabel } from "@/lib/sectors";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => SECTORS.map((s) => ({ sector: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ sector: string }> }): Promise<Metadata> {
  const s = sectorBySlug((await params).sector);
  if (!s) return {};
  const p = photos[s.photo ?? "tekentafel"];
  return pageMeta(`/lichtplan/${s.slug}/`, s, { openGraph: { images: [{ url: p.src, width: p.width, height: p.height }] } });
}

const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eur0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });


export default async function Page({ params }: { params: Promise<{ sector: string }> }) {
  const s = sectorBySlug((await params).sector);
  if (!s) notFound();
  const photo = s.photo ? photos[s.photo] : null;
  const ex = example(s);
  const cur = CURRENT_SYSTEMS.find((c) => c.key === s.preset?.current);
  const label = sectorLabel(s);
  const url = `${site.url}/lichtplan/${s.slug}/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: s.title,
        description: s.description,
        inLanguage: "nl-NL",
        isPartOf: { "@id": `${site.url}/#website` },
        ...(photo ? { primaryImageOfPage: `${site.url}${photo.src}` } : {}),
        about: { "@type": "Thing", name: s.h1 },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Lichtplan", item: `${site.url}/lichtplan/` },
          { "@type": "ListItem", position: 3, name: label, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="page-head lp-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Kruimelpad">
            <Link href="/">Home</Link> / <Link href="/lichtplan/">Lichtplan</Link> / <span>{label}</span>
          </nav>
          <h1>{s.h1}</h1>
          <p>{s.intro}</p>
          <TrustBar compact />
        </div>
      </header>

      <section className="section lp-section">
        <div className="wrap">
          {s.preset ? (
            <>
              <LichtplanTool preset={s.preset} />
              <TermLinks label="Begrippen in het lichtplan" slugs={["lux", "ugr", "gelijkmatigheid", "werkvlak", "onderhoudsfactor", "nen-en-12464-1"]} />
            </>
          ) : s.custom ? (
            <div className="maatwerk">
              <div>
                <h2>Zo werkt een plan op maat</h2>
                <p>
                  {label} rekent u niet met een binnen-lichtplan door: er is geen plafond dat licht terugkaatst en de armaturen staan vaak op
                  afstand of hoogte. Daarom rekent een specialist het voor u door.
                </p>
                <ol className="maatwerk__steps">{s.custom.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                {photo && (
                  <figure className="cover">
                    <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 960px) 100vw, 520px" />
                  </figure>
                )}
              </div>
              <MaatwerkForm topic={s.slug} label={label} fields={s.custom.fields} />
            </div>
          ) : null}
        </div>
      </section>

      {s.preset && s.example && ex && (
      <section className="section section--steel">
        <div className="wrap lp-intro">
          <div>
            <h2>Rekenvoorbeeld</h2>
            <p>{s.example.text} Doorgerekend met dezelfde module als de tool hierboven, bij een stroomprijs van € 0,25 per kWh:</p>
            {ex.r && ex.r.fixture ? (
              <dl className="example">
                <div><dt>Armaturen</dt><dd>{ex.r.count} × {ex.r.fixture.name}</dd></div>
                <div><dt>Verlichtingssterkte</dt><dd>{ex.r.achievedLux} lux (norm {ex.r.targetLux} lux)</dd></div>
                {ex.r.uniformity != null && <div><dt>Gelijkmatigheid U0</dt><dd>{dec2.format(ex.r.uniformity)} (norm {dec2.format(ex.r.u0Target ?? 0)})</dd></div>}
                <div><dt>Vermogen</dt><dd>{num.format(ex.r.watt)} W, {dec1.format(ex.r.watt / ex.r.area)} W/m²</dd></div>
                <div><dt>Verbruik</dt><dd>{num.format(ex.r.kwhPerYear)} kWh per jaar</dd></div>
                {ex.plan.totals.savingPerYear != null && ex.plan.totals.savingPerYear > 0 && (
                  <div><dt>Besparing t.o.v. {cur?.label.split(" (")[0]}</dt><dd>{eur0.format(ex.plan.totals.savingPerYear)} per jaar</dd></div>
                )}
                {ex.plan.totals.paybackYears != null && <div><dt>Terugverdientijd materiaal</dt><dd>{dec1.format(ex.plan.totals.paybackYears)} jaar</dd></div>}
              </dl>
            ) : (
              <p>Voor deze ruimte maken we een plan op maat.</p>
            )}
            <p className="lp-muted lp-small">Indicatief: zonder installatiekosten en met webshopprijzen excl. btw. Uw eigen maten en stroomprijs vult u in de tool in.</p>
          </div>
          {photo && (<figure className="cover">
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 960px) 100vw, 520px" />
          </figure>)}
        </div>
      </section>
      )}

      <section className="section">
        <div className="wrap">
          {s.norms ? (
            <>
              <div className="section__head">
                <h2>{s.norms.title ?? "Wat de norm vraagt"}</h2>
                <p>{s.norms.intro}</p>
              </div>
              <div className="lp-table-wrap">
                <table className="lp-table">
                  <thead>
                    <tr>{s.norms.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {s.norms.rows.map((row) => (
                      <tr key={row[0]}>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {s.norms.note && <p className="lp-small lp-muted">{s.norms.note}</p>}
              {s.norms.sources && (
                <div className="sources">
                  <h3>Bronnen</h3>
                  <ul>{s.norms.sources.map(([l, u]) => <li key={u}><a href={u} rel="noopener nofollow">{l}</a></li>)}</ul>
                </div>
              )}
            </>
          ) : (
            <>
          <div className="section__head">
            <h2>Wat de norm vraagt</h2>
            <p>Eisen uit NEN-EN 12464-1:2021 per ruimte. De tool rekent met deze waarden.</p>
          </div>
          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr>
                  <th scope="col">Ruimte</th>
                  <th scope="col">Verlichtingssterkte</th>
                  <th scope="col">Gelijkmatigheid U0</th>
                  <th scope="col">Verblinding UGR</th>
                  <th scope="col">Kleurweergave Ra</th>
                </tr>
              </thead>
              <tbody>
                {s.normKeys.map((k) => {
                  const t = roomType(k);
                  return (
                    <tr key={k}>
                      <td>{t.label}</td>
                      <td>{t.lux} lux{t.task > t.lux ? `, werkplek ${t.task} lux` : ""}</td>
                      <td>≥ {dec2.format(t.u0)}</td>
                      <td>≤ {t.ugr}</td>
                      <td>≥ {t.ra}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
            </>
          )}
        </div>
      </section>

      {s.tables?.map((t) => (
        <section key={t.title} className="section">
          <div className="wrap">
            <div className="section__head">
              <h2>{t.title}</h2>
              <p>{t.intro}</p>
            </div>
            <div className="lp-table-wrap">
              <table className="lp-table">
                <thead><tr>{t.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>{t.rows.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
            {t.note && <p className="lp-small lp-muted">{t.note}</p>}
          </div>
        </section>
      ))}

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Ons advies</h2>
          </div>
          <div className="advice">
            {s.advice.map(([t, d]) => (
              <div key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <h3 className="pitfalls__head">Veelgemaakte fouten</h3>
          <ul className="pitfalls">
            {s.pitfalls.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Veelgestelde vragen</h2>
          </div>
          <div className="faq">
            {s.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <div className="related">
            <h2>Verder lezen</h2>
            <ul>
              {s.related.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
              {SECTORS.filter((o) => o.slug !== s.slug && !s.related.some((l) => l.href.endsWith(`/${o.slug}/`)))
                .slice(0, 3)
                .map((o) => <li key={o.slug}><Link href={`/lichtplan/${o.slug}/`}>{o.preset ? `Lichtplan ${sectorLabel(o).toLowerCase()}` : sectorLabel(o)}</Link></li>)}
            </ul>
          </div>
        </div>
      </section>

      <WhitepaperCta />
    </>
  );
}
