import type { Metadata } from "next";
import { LichtplanBand } from "@/components/LichtplanBand";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostList } from "@/components/PostList";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { featuredPerGroup } from "@/lib/products";

import { getArticles } from "@/lib/content";
import { CLUSTER_GUIDES } from "@/lib/cluster-guides";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";
import { clusterBySlug, clusters } from "@/lib/site";

const CLUSTER_PRODUCTS: Record<string, string[]> = {
  "overstappen-op-led": ["led-tl-t8", "led-tl-t5", "led-pl-c", "led-pl-s", "led-pl-l"],
  toepassingen: ["led-tl-t8", "led-tl-t5", "gu10-spots"],
  vergelijken: ["led-tl-t8", "led-tl-t5", "led-pl-c", "led-pl-s", "led-pl-l", "gu10-spots", "slimme-led-lampen"],
  "energie-besparen": ["led-tl-t8", "led-tl-t5", "led-pl-l"],
};

type Params = { params: Promise<{ cluster: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return clusters.filter((c) => c.slug !== "kennisbank").map((c) => ({ cluster: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = clusterBySlug((await params).cluster);
  if (!c) return {};
  return pageMeta(`/onderwerpen/${c.slug}/`, { title: c.title, description: c.intro });
}

export default async function ClusterPage({ params }: Params) {
  const c = clusterBySlug((await params).cluster);
  if (!c) notFound();
  const posts = getArticles().filter((a) => a.cluster === c.slug);
  const picks = featuredPerGroup(CLUSTER_PRODUCTS[c.slug]);
  const guide = CLUSTER_GUIDES[c.slug];
  const ld = { "@context": "https://schema.org", ...breadcrumbLd([[c.title, `/onderwerpen/${c.slug}/`]]) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {guide && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(guide.faq)) }} />}
      <header className="page-head">
        <div className="wrap">
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </header>
      <section className="section section--steel">
        <div className="wrap">
          {posts.length > 0 ? (
            <PostList posts={posts} />
          ) : (
            <p>De eerste artikelen in dit onderwerp verschijnen binnenkort.</p>
          )}
        </div>
      </section>
      {guide?.tables.map((tb) => (
        <section key={tb.title} className="section">
          <div className="wrap">
            <div className="section__head">
              <h2>{tb.title}</h2>
              <p>{tb.intro}</p>
            </div>
            <div className="lp-table-wrap">
              <table className="lp-table">
                <thead><tr>{tb.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
                <tbody>
                  {tb.rows.map((row, r) => (
                    <tr key={r}>{row.map((cell, i) => <td key={i}>{typeof cell === "string" ? cell : <Link href={cell[1]}>{cell[0]}</Link>}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            {tb.note && <p className="lp-small lp-muted">{tb.note}</p>}
          </div>
        </section>
      ))}
      {guide && (
        <section className="section section--steel">
          <div className="wrap">
            <h2>Veelgestelde vragen</h2>
            <div className="faq">
              {guide.faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            </div>
          </div>
        </section>
      )}
      {picks.length > 0 && (
        <section className="section section--products">
          <div className="wrap">
            <div className="section__head">
              <h2>Producten bij dit onderwerp</h2>
              <p><Link href="/producten/">Alle producten vergelijken</Link></p>
            </div>
            <ProductGrid>
              {picks.map(({ group, product }) => <ProductCard key={product.sku} product={product} label={group.title} />)}
            </ProductGrid>
          </div>
        </section>
      )}
      <LichtplanBand
        title="Van lezen naar een plan voor uw pand"
        text="Upload een plattegrond of teken uw ruimtes in. U ziet direct hoeveel armaturen u nodig heeft volgens NEN-EN 12464-1."
        cta="Start uw lichtplan"
      />
    </>
  );
}
