import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getArticle, getArticles } from "@/lib/content";
import { clusterBySlug, site } from "@/lib/site";
import { comparable, getGroup, productsFetchedAt, type Group } from "@/lib/products";
import { ProductTable } from "@/components/ProductTable";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: `/artikelen/${a.slug}/` },
    openGraph: { title: a.title, description: a.description, type: "article", publishedTime: a.date },
  };
}

export default async function ArticlePage({ params }: Params) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const cluster = clusterBySlug(a.cluster);
  const groups = a.products.map(getGroup).filter((g): g is Group => Boolean(g));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    inLanguage: "nl-NL",
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.owner },
    mainEntityOfPage: `${site.url}/artikelen/${a.slug}/`,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="article-head">
        <div className="wrap">
          <ol className="crumbs">
            <li><Link href="/">Home</Link></li>
            {cluster && <li><Link href={`/onderwerpen/${cluster.slug}/`}>{cluster.title}</Link></li>}
          </ol>
          <h1>{a.title}</h1>
          <p className="lede">{a.description}</p>
          <p className="post__meta">
            <time dateTime={a.date}>{formatDate(a.date)}</time>
            <span>{a.minutes} min lezen</span>
          </p>
        </div>
      </header>
      <div className="wrap article-body">
        <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
        <aside className="aside" aria-label="Besparing berekenen">
          <h2>Reken het door voor je eigen pand</h2>
          <p>Vul aantal lampen, vermogen en branduren in en zie direct de jaarlijkse besparing.</p>
          <Link className="btn btn--amber" href="/calculators/led-besparing/">Naar de calculator</Link>
        </aside>
      </div>
      {groups.length > 0 && (
        <section className="section section--steel" aria-labelledby="producten">
          <div className="wrap">
            <div className="section__head">
              <h2 id="producten">Passende producten</h2>
              <p>Lighto is het eigen merk van {site.owner}. Prijzen inclusief btw, volgens gloeilampgoedkoop.nl op {formatDate(productsFetchedAt)}.</p>
            </div>
            {groups.map((g) => (
              <div key={g.slug} className="pgroup">
                <h3 className="pgroup__title">{g.title}</h3>
                <ProductTable products={comparable(g).filter((p) => p.inStock).slice(0, 6)} />
                <p className="note"><Link href={`/producten/${g.slug}/`}>Alle {g.title} vergelijken</Link></p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
