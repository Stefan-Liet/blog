import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LichtplanTool } from "@/components/lichtplan/Tool";
import { TrustBar } from "@/components/TrustBar";
import { WhitepaperCta } from "@/components/WhitepaperCta";
import { CURRENT_SYSTEMS, roomType } from "@/lib/lichtplan/norms";
import { photos } from "@/lib/images";
import { SECTORS, sectorBySlug, sectorExample as example } from "@/lib/sectors";
import { site } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => SECTORS.map((s) => ({ sector: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ sector: string }> }): Promise<Metadata> {
  const s = sectorBySlug((await params).sector);
  if (!s) return {};
  const p = photos[s.photo];
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: `/lichtplan/${s.slug}/` },
    openGraph: { title: s.title, description: s.description, images: [{ url: p.src, width: p.width, height: p.height }] },
  };
}

const num = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eur0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });


export default async function Page({ params }: { params: Promise<{ sector: string }> }) {
  const s = sectorBySlug((await params).sector);
  if (!s) notFound();
  const photo = photos[s.photo];
  const { plan, r } = example(s);
  const cur = CURRENT_SYSTEMS.find((c) => c.key === s.preset.current);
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
        primaryImageOfPage: `${site.url}${photo.src}`,
        about: { "@type": "Thing", name: s.h1 },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Lichtplan", item: `${site.url}/lichtplan/` },
          { "@type": "ListItem", position: 3, name: s.preset.label, item: url },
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
            <Link href="/">Home</Link> / <Link href="/lichtplan/">Lichtplan</Link> / <span>{s.preset.label}</span>
          </nav>
          <p className="eyebrow">{s.eyebrow}</p>
          <h1>{s.h1}</h1>
          <p>{s.intro}</p>
          <TrustBar compact />
        </div>
      </header>

      <section className="section lp-section">
        <div className="wrap">
          <LichtplanTool preset={s.preset} />
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap lp-intro">
          <div>
            <h2>Rekenvoorbeeld</h2>
            <p>{s.example.text} Doorgerekend met dezelfde module als de tool hierboven, bij een stroomprijs van € 0,25 per kWh:</p>
            {r && r.fixture ? (
              <dl className="example">
                <div><dt>Armaturen</dt><dd>{r.count} × {r.fixture.name}</dd></div>
                <div><dt>Verlichtingssterkte</dt><dd>{r.achievedLux} lux (norm {r.targetLux} lux)</dd></div>
                {r.uniformity != null && <div><dt>Gelijkmatigheid U0</dt><dd>{dec2.format(r.uniformity)} (norm {dec2.format(r.u0Target ?? 0)})</dd></div>}
                <div><dt>Vermogen</dt><dd>{num.format(r.watt)} W, {dec1.format(r.watt / r.area)} W/m²</dd></div>
                <div><dt>Verbruik</dt><dd>{num.format(r.kwhPerYear)} kWh per jaar</dd></div>
                {plan.totals.savingPerYear != null && plan.totals.savingPerYear > 0 && (
                  <div><dt>Besparing t.o.v. {cur?.label.split(" (")[0]}</dt><dd>{eur0.format(plan.totals.savingPerYear)} per jaar</dd></div>
                )}
                {plan.totals.paybackYears != null && <div><dt>Terugverdientijd materiaal</dt><dd>{dec1.format(plan.totals.paybackYears)} jaar</dd></div>}
              </dl>
            ) : (
              <p>Voor deze ruimte maken we een plan op maat.</p>
            )}
            <p className="lp-muted lp-small">Indicatief: zonder installatiekosten en met webshopprijzen excl. btw. Uw eigen maten en stroomprijs vult u in de tool in.</p>
          </div>
          <figure className="cover">
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 960px) 100vw, 520px" />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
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
        </div>
      </section>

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
                .map((o) => <li key={o.slug}><Link href={`/lichtplan/${o.slug}/`}>Lichtplan {o.preset.label.toLowerCase()}</Link></li>)}
            </ul>
          </div>
        </div>
      </section>

      <WhitepaperCta />
    </>
  );
}
