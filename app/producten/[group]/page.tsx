import type { Metadata } from "next";
import { LichtplanBand } from "@/components/LichtplanBand";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductTable } from "@/components/ProductTable";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { formatDate } from "@/lib/content";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { comparable, featured, getGroup, getGroups, GROUP_INFO, productSource, productsFetchedAt } from "@/lib/products";

type Params = { params: Promise<{ group: string }> };

export function generateStaticParams() {
  return getGroups().map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = getGroup((await params).group);
  if (!g) return {};
  return pageMeta(`/producten/${g.slug}/`, { title: `${g.title} vergelijken`, description: GROUP_INFO[g.slug]?.intro ?? "" });
}

export default async function Page({ params }: Params) {
  const g = getGroup((await params).group);
  if (!g) notFound();
  const info = GROUP_INFO[g.slug];
  const rows = comparable(g);
  const ld = { "@context": "https://schema.org", ...breadcrumbLd([["Producten", "/producten/"], [g.title, `/producten/${g.slug}/`]]) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="page-head">
        <div className="wrap">
          <ol className="crumbs">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/producten/">Producten</Link></li>
          </ol>
          <h1>{g.title} vergelijken</h1>
          {info && <p>{info.intro}</p>}
          {info?.article && (
            <p className="page-head__link">
              Eerst uitzoeken wat u nodig heeft? Lees <Link href={`/artikelen/${info.article.slug}/`}>{info.article.title}</Link>.
            </p>
          )}
        </div>
      </header>
      <section className="section section--products">
        <div className="wrap">
          <div className="section__head"><h2>Zuinigste keuzes op voorraad</h2><p>Gerangschikt op lumen per watt.</p></div>
          <ProductGrid>{featured(g, 3).map((p) => <ProductCard key={p.sku} product={p} />)}</ProductGrid>
        </div>
      </section>
      <section className="section">
        <div className="wrap"><div className="section__head"><h2>Alle uitvoeringen vergelijken</h2></div></div>
        <div className="wrap">
          <ProductTable
            products={rows}
            caption={`Specificaties en prijzen volgens ${productSource.replace("https://", "")} op ${formatDate(g.fetchedAt ?? productsFetchedAt)}, omgerekend naar excl. btw. Lighto is het eigen merk van Lampgoedkoop Pro.`}
          />
          <p className="note">
            Zakelijke staffelprijzen voor grotere aantallen? Die vraagt u aan bij Lampgoedkoop Pro.
          </p>
        </div>
      </section>
      <LichtplanBand
        title="Liever nieuwe armaturen dan losse lampen?"
        text="Een lichtplan laat zien hoeveel LED-armaturen uw ruimte nodig heeft om aan de norm te voldoen, met productlijst en indicatieve offerte."
        cta="Maak gratis een lichtplan"
      />
    </>
  );
}
