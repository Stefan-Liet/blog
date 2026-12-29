import type { ReactNode } from "react";
import { TermLinks } from "@/components/TermLinks";
import { breadcrumbLd } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { path: string; name: string; description: string; h1: string; lede: string; tool: ReactNode; terms: string[]; faq: [string, string][]; children: ReactNode };

/** Vaste opbouw van een rekenhulp: kop, tool, uitleg, veelgestelde vragen en structured data. */
export function CalcPage({ path, name, description, h1, lede, tool, terms, faq, children }: Props) {
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name,
        url: `${site.url}${path}`,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "nl-NL",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        publisher: { "@id": `${site.url}/#organisatie` },
      },
      breadcrumbLd([[name, path]]),
      { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="page-head">
        <div className="wrap">
          <h1>{h1}</h1>
          <p>{lede}</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap calc-page">
          {tool}
          <TermLinks slugs={terms} />
        </div>
      </section>
      {children}
      <section className="section">
        <div className="wrap">
          <h2>Veelgestelde vragen</h2>
          <div className="faq">
            {faq.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function CalcTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="lp-table-wrap">
      <table className="lp-table">
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([label, ...cells]) => (
            <tr key={label}><th scope="row">{label}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
