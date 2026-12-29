import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photoFor, photos } from "@/lib/images";
import { notFound } from "next/navigation";
import { formatDate, getArticle, getArticles } from "@/lib/content";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { clusterBySlug, clusterHref, site } from "@/lib/site";
import { comparable, featured, getGroup, productsFetchedAt, type Group } from "@/lib/products";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { ProductTable } from "@/components/ProductTable";
import { PromoBlock } from "@/components/Promo";
import { promosFor, splitWithPromos } from "@/lib/promos";
import { autoLink } from "@/lib/glossary";

// Dagelijks opnieuw opbouwen, zodat promoties met een begin- of einddatum vanzelf wisselen.
export const revalidate = 86400;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  const photo = photoFor(a.image);
  return pageMeta(`/artikelen/${a.slug}/`, a, {
    openGraph: {
      type: "article",
      publishedTime: a.date,
      ...(a.updated ? { modifiedTime: a.updated } : {}),
      ...(photo ? { images: [{ url: photo.src, width: 1600, height: 1067 }] } : {}),
    },
  });
}

export default async function ArticlePage({ params }: Params) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const cluster = clusterBySlug(a.cluster);
  const groups = a.products.map(getGroup).filter((g): g is Group => Boolean(g));
  const top = groups.length ? featured(groups[0], 2) : [];
  const html = autoLink(a.html, `/artikelen/${a.slug}/`);
  const cut = html.indexOf("<h2");
  const intro = cut > 0 ? html.slice(0, cut) : html;
  const rest = cut > 0 ? html.slice(cut) : "";
  // Lees ook: zelfde onderwerp en gedeelde productgroepen eerst, geen artikelen waar de tekst al naar linkt.
  const linked = new Set([...html.matchAll(/href="\/artikelen\/([^/"]+)\//g)].map((m) => m[1]));
  const related = getArticles()
    .filter((o) => o.slug !== a.slug && !linked.has(o.slug))
    .map((o) => ({ o, score: (o.cluster === a.cluster ? 2 : 0) + o.products.filter((p) => a.products.includes(p)).length }))
    .sort((x, y) => y.score - x.score || (x.o.date < y.o.date ? 1 : -1))
    .slice(0, 3)
    .map((x) => x.o);
  const restParts = splitWithPromos(rest, a.cluster);
  const sidePromo = promosFor("artikel-zijbalk", a.cluster)[0];
  const cover = photoFor(a.image);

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
    ...(cover ? { image: `${site.url}${cover.src}` } : {}),
  };

  const crumbLd = {
    "@context": "https://schema.org",
    ...breadcrumbLd([...(cluster ? [[cluster.title, clusterHref(cluster.slug)] as [string, string]] : []), [a.title, `/artikelen/${a.slug}/`]]),
  };

  const faqLd = a.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <header className="article-head">
        <div className="wrap">
          <ol className="crumbs">
            <li><Link href="/">Home</Link></li>
            {cluster && <li><Link href={clusterHref(cluster.slug)}>{cluster.title}</Link></li>}
          </ol>
          <h1>{a.title}</h1>
          <p className="lede">{a.description}</p>
          {groups.length > 0 && (<p className="article-head__cta"><a className="btn btn--amber" href="#producten">Direct naar de producten</a></p>)}
          <p className="post__meta">
            <time dateTime={a.date}>{formatDate(a.date)}</time>
            {a.updated && a.updated !== a.date && <span>Bijgewerkt op <time dateTime={a.updated}>{formatDate(a.updated)}</time></span>}
            <span>{a.minutes} min lezen</span>
          </p>
          {cover && (
            <figure className="article-cover">
              <Image src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} priority sizes="(max-width: 1200px) 100vw, 1200px" />
            </figure>
          )}
        </div>
      </header>
      <div className="wrap article-body">
        <div className="prose">
          <div dangerouslySetInnerHTML={{ __html: intro }} />
          {top.length > 0 && (
            <div className="inline-products" aria-label="Aanbevolen producten">
              <p className="inline-products__head">
                {a.products[0] === "slimme-led-lampen" ? "Meteen bestellen? Slimme lampen van Lighto op voorraad." : "Meteen bestellen? Dit zijn de zuinigste vervangers op voorraad."}
              </p>
              <div className="pgrid pgrid--inline">
                {top.map((p) => <ProductCard key={p.sku} product={p} compact />)}
              </div>
            </div>
          )}
          <aside className="lp-cta" aria-label="Gratis lichtplan">
            <Image src={photos.tekentafel.src} alt="" width={photos.tekentafel.width} height={photos.tekentafel.height} sizes="200px" />
            <div>
              <p className="lp-cta__title">Hoeveel armaturen heeft uw pand nodig?</p>
              <p>Teken uw ruimtes in en ontvang gratis een lichtplan volgens NEN-EN 12464-1, met productlijst en offerte.</p>
              <Link className="btn btn--amber" href="/lichtplan/">Maak gratis een lichtplan</Link>
            </div>
          </aside>
          {restParts.map((part, i) =>
            "promo" in part
              ? <PromoBlock key={i} promo={part.promo} />
              : <div key={i} dangerouslySetInnerHTML={{ __html: part.html }} />
          )}
          {related.length > 0 && (
            <nav className="readmore" aria-labelledby="lees-ook">
              <h2 id="lees-ook">Lees ook</h2>
              <ul className="readmore__list">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/artikelen/${r.slug}/`}>{r.title}</Link>
                    <p>{r.description}</p>
                  </li>
                ))}
              </ul>
              <p className="termlinks"><span className="termlinks__label">Begrip opzoeken?</span> <Link href="/kennisbank/">Naar de kennisbank</Link></p>
            </nav>
          )}
        </div>
        <aside className="aside-col" aria-label="Producten en tools">
          {groups.length > 0 && (
            <div className="aside aside--products">
              <h2>{groups[0].title}</h2>
              <p>Vergelijk alle uitvoeringen op lumen per watt, lichtkleur en prijs.</p>
              <a className="btn btn--amber" href="#producten">Naar de producten</a>
              <Link className="aside__link" href={`/producten/${groups[0].slug}/`}>Volledige vergelijking</Link>
            </div>
          )}
          {sidePromo && <PromoBlock promo={sidePromo} variant="zijbalk" />}
          <div className="aside aside--lichtplan">
            <h2>Gratis lichtplan voor uw pand</h2>
            <p>Upload uw plattegrond, teken ruimtes en werkplekken in en zie hoeveel armaturen u nodig heeft. Met offerte.</p>
            <Link className="btn btn--amber" href="/lichtplan/">Maak een lichtplan</Link>
          </div>
          {groups.some((g) => g.slug.startsWith("led-tl")) ? (
            <div className="aside">
              <h2>LED-buis of nieuw armatuur?</h2>
              <p>Vul in wat er nu hangt en zie welke LED-buis past, wat elke route kost en wanneer die zich terugverdient.</p>
              <Link className="btn btn--ghost-inverse" href="/tl-naar-led/">Naar de TL-keuzehulp</Link>
            </div>
          ) : (
            <div className="aside">
              <h2>Reken het door voor uw eigen pand</h2>
              <p>Vul aantal lampen, vermogen en branduren in en zie direct de jaarlijkse besparing.</p>
              <Link className="btn btn--ghost-inverse" href="/calculators/led-besparing/">Naar de calculator</Link>
            </div>
          )}
        </aside>
      </div>
      {groups.length > 0 && (
        <section className="section section--products" aria-labelledby="producten">
          <div className="wrap">
            <div className="section__head">
              <h2 id="producten">Passende producten</h2>
              <p>Lighto is het eigen merk van {site.owner}. Prijzen excl. btw, omgerekend van gloeilampgoedkoop.nl op {formatDate(groups[0]?.fetchedAt ?? productsFetchedAt)}.</p>
            </div>
            {groups.map((g) => (
              <div key={g.slug} className="pgroup">
                <h3 className="pgroup__title">{g.title}</h3>
                <ProductGrid>
                  {featured(g, 3).map((p) => <ProductCard key={p.sku} product={p} />)}
                </ProductGrid>
                <div className="pgroup__table">
                  <ProductTable products={comparable(g).filter((p) => p.inStock).slice(0, 8)} />
                </div>
                <p className="note"><Link href={`/producten/${g.slug}/`}>Alle {g.title} vergelijken</Link></p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
