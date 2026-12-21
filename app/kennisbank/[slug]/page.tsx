import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/content";
import { autoLink, getTerm, getTerms } from "@/lib/glossary";
import { site } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getTerms().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = getTerm((await params).slug);
  if (!t) return {};
  const title = `${t.term}: wat is het?`;
  return { title, description: t.short, alternates: { canonical: `/kennisbank/${t.slug}/` }, openGraph: { title, description: t.short } };
}

export default async function TermPage({ params }: Params) {
  const t = getTerm((await params).slug);
  if (!t) notFound();
  const self = `/kennisbank/${t.slug}/`;
  const related = t.related.map(getTerm).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const articles = t.articles.map(getArticle).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const ld = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: t.term,
    description: t.short,
    url: `${site.url}${self}`,
    inLanguage: "nl-NL",
    inDefinedTermSet: { "@type": "DefinedTermSet", name: "Kennisbank verlichting", url: `${site.url}/kennisbank/` },
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="article-head">
        <div className="wrap">
          <ol className="crumbs">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/kennisbank/">Kennisbank</Link></li>
            <li>{t.group}</li>
          </ol>
          <h1>{t.term}</h1>
          <p className="lede">{t.short}</p>
        </div>
      </header>
      <div className="wrap article-body">
        <div className="prose">
          <div dangerouslySetInnerHTML={{ __html: autoLink(t.html, self, { maxTerms: 6, maxPages: 3 }) }} />
          {articles.length > 0 && (
            <>
              <h2>Meer weten</h2>
              <ul>
                {articles.map((a) => <li key={a.slug}><Link href={`/artikelen/${a.slug}/`}>{a.title}</Link></li>)}
              </ul>
            </>
          )}
        </div>
        <aside className="aside-col" aria-label="Gerelateerde begrippen">
          {related.length > 0 && (
            <div className="aside aside--terms">
              <h2>Gerelateerde begrippen</h2>
              <ul className="kb__side">
                {related.map((r) => <li key={r.slug}><Link href={`/kennisbank/${r.slug}/`}>{r.term}</Link></li>)}
              </ul>
              <Link className="aside__link" href="/kennisbank/">Alle begrippen</Link>
            </div>
          )}
          <div className="aside aside--lichtplan">
            <h2>Gratis lichtplan voor uw pand</h2>
            <p>Teken uw ruimtes in en zie hoeveel armaturen u nodig heeft volgens NEN-EN 12464-1. Met productlijst en offerte.</p>
            <Link className="btn btn--amber" href="/lichtplan/">Maak een lichtplan</Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
