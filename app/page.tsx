import Link from "next/link";
import { Calculator } from "@/components/Calculator";
import { PostList } from "@/components/PostList";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { featuredPerGroup } from "@/lib/products";
import { getArticles } from "@/lib/content";
import { clusters, site } from "@/lib/site";
import { PromoBlock } from "@/components/Promo";
import { promosFor } from "@/lib/promos";

export const revalidate = 86400;

const LUX = [
  ["Kantoor, beeldschermwerk", "500 lx"],
  ["Werkplaats, algemeen", "300 – 500 lx"],
  ["Winkel, verkoopruimte", "300 lx"],
  ["Magazijn, expeditie en inpak", "300 lx"],
  ["Magazijn, opslag", "100 – 200 lx"],
  ["Gangen en verkeersruimtes", "100 lx"],
];

export default function Home() {
  const posts = getArticles().slice(0, 6);
  const picks = featuredPerGroup();
  const homePromo = promosFor("home")[0];
  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div>
            <h1>Licht kiezen zonder giswerk.</h1>
            <p className="hero__lede">Praktisch verlichtingsadvies voor bedrijven, van TL-buis tot terugverdientijd.</p>
            <div className="hero__actions">
              <Link className="btn btn--amber" href="/lichtplan/">Maak gratis een lichtplan</Link>
              <Link className="btn btn--primary" href="/producten/">Bekijk LED-vervangers</Link>
              <Link className="btn btn--ghost" href="/artikelen/tl-vervangen-door-led/">Lees de TL-overstapgids</Link>
            </div>
          </div>
          <div className="hero__panel">
            <p className="hero__panel-title">Wat levert LED jouw pand op?</p>
            <Calculator compact proUrl={site.proUrl} />
          </div>
        </div>
      </section>

      <section className="section section--products">
        <div className="wrap">
          <div className="section__head">
            <h2>Direct vervangen: per lamptype de zuinigste keuze</h2>
            <p>
              Per productgroep de vervanger met de meeste lumen per watt die op voorraad is.{" "}
              <Link href="/producten/">Alle producten vergelijken</Link>
            </p>
          </div>
          <ProductGrid>
            {picks.map(({ group, product }) => (
              <ProductCard key={product.sku} product={product} label={group.title} />
            ))}
          </ProductGrid>
          <p className="note">Lighto is het eigen merk van {site.owner}. Prijzen volgens gloeilampgoedkoop.nl.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section__head">
            <h2>Vijf vragen, vijf plekken om te beginnen</h2>
            <p>Geen chronologische blog, maar vaste onderwerpen die per vraag worden uitgebouwd.</p>
          </div>
          <ol className="index">
            {clusters.map((c, i) => (
              <li key={c.slug}>
                <Link href={`/onderwerpen/${c.slug}/`}>
                  <span className="index__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="index__title">{c.title}</span>
                  <span className="index__short">{c.short}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {homePromo && (
        <section className="section section--promo">
          <div className="wrap">
            <PromoBlock promo={homePromo} variant="band" />
          </div>
        </section>
      )}

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Nieuw in de gids</h2>
          </div>
          <PostList posts={posts} />
        </div>
      </section>

      <section className="section">
        <div className="wrap lux">
          <div>
            <h2>Hoeveel licht heeft een ruimte nodig?</h2>
            <p className="lux__intro">
              Richtwaarden voor de verlichtingssterkte op het werkvlak, afgeleid van NEN-EN 12464-1. Een startpunt voor je
              keuze, geen vervanging van een lichtplan.
            </p>
            <p className="lux__intro"><Link href="/artikelen/lumen-en-lux/">Lumen en lux uitgelegd</Link></p>
          </div>
          <table className="table">
            <thead><tr><th scope="col">Ruimte of taak</th><th scope="col">Richtwaarde</th></tr></thead>
            <tbody>
              {LUX.map(([r, v]) => (<tr key={r}><td>{r}</td><td>{v}</td></tr>))}
            </tbody>
            <caption>Controleer voor je project altijd de actuele norm en de specifieke taak.</caption>
          </table>
        </div>
      </section>

      <section className="band">
        <div className="wrap band__grid">
          <div>
            <h2>Een project met tientallen of honderden lampen?</h2>
            <p>
              Teken je pand in en ontvang direct een lichtplan volgens de norm, met productlijst en een indicatieve offerte van{" "}
              {site.owner}.
            </p>
          </div>
          <div className="band__actions">
            <Link className="btn btn--amber" href="/lichtplan/">Maak een lichtplan</Link>
            <Link className="btn btn--ghost" href="/calculators/led-besparing/">Eerst besparing berekenen</Link>
          </div>
        </div>
      </section>
    </>
  );
}
