import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos, type PhotoKey } from "@/lib/images";
import { Calculator } from "@/components/Calculator";
import { PostList } from "@/components/PostList";
import { ProductCard, ProductGrid } from "@/components/ProductCard";
import { featuredPerGroup } from "@/lib/products";
import { getArticles } from "@/lib/content";
import { clusterHref, clusters, site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { PromoBlock } from "@/components/Promo";
import { promosFor } from "@/lib/promos";
import { SECTORS, sectorBySlug, sectorExample } from "@/lib/sectors";
import { TrustBar } from "@/components/TrustBar";
import { WhitepaperCta } from "@/components/WhitepaperCta";

export const revalidate = 86400;

export const metadata: Metadata = pageMeta("/", { title: site.name, description: site.description });

const LUX = [
  ["Kantoor, beeldschermwerk", "500 lx"],
  ["Werkplaats, algemeen", "300 – 500 lx"],
  ["Winkel, verkoopruimte", "300 lx"],
  ["Magazijn, expeditie en inpak", "300 lx"],
  ["Magazijn, opslag", "100 – 200 lx"],
  ["Gangen en verkeersruimtes", "100 lx"],
];

const TRUST = [
  "Volgens NEN-EN 12464-1",
  "Gecontroleerd door een lichtspecialist",
  "Productlijst en offerte, prijzen excl. btw",
  "Geen account nodig",
];

const STEPS = [
  ["Upload of teken uw plattegrond", "Een foto of scan van de plattegrond, of teken op het raster. Eén bekende maat is genoeg om op schaal te rekenen."],
  ["Geef per ruimte het gebruik aan", "Kantoor, magazijn, werkplaats of winkel, met plafondhoogte. Bureaus en werkbanken tekent u erbij."],
  ["Ontvang plan en offerte", "Aantal en plaats van de armaturen, lux per ruimte en per werkplek, verbruik en een offerte excl. btw."],
];

const SPACES: { title: string; lux: string; text: string; photo: PhotoKey; slug: string }[] = [
  { title: "Kantoor", lux: "500 lx", text: "Beeldschermwerk zonder verblinding, UGR onder 19.", photo: "kantoor", slug: "kantoor" },
  { title: "Magazijn", lux: "150 – 300 lx", text: "Highbays tussen de stellingen, ook bij 10 meter hoogte.", photo: "magazijn", slug: "magazijn" },
  { title: "Werkplaats", lux: "300 – 500 lx", text: "Gelijkmatig licht op de werkbank, goede kleurweergave.", photo: "werkplaats", slug: "werkplaats" },
  { title: "Winkel", lux: "300 lx", text: "Algemeen licht plus accent op de schappen.", photo: "winkel", slug: "winkel" },
  { title: "Bedrijfshal", lux: "300 lx", text: "LED-highbays voor productie en opslag onder een hoog dak.", photo: "bedrijfshal", slug: "bedrijfshal" },
  { title: "School", lux: "500 lx", text: "Klaslokalen en trainingsruimtes, met extra licht op het bord.", photo: "school", slug: "school" },
  { title: "Horeca", lux: "500 lx", text: "Waterdichte armaturen met goede kleurweergave in de keuken.", photo: "horeca", slug: "horeca" },
  { title: "Parkeergarage", lux: "75 lx", text: "IP65-lichtlijnen boven de rijbanen, met sensoren te dimmen.", photo: "parkeergarage", slug: "parkeergarage" },
];

export default function Home() {
  const heroEx = sectorExample(sectorBySlug("kantoor")!)!;
  const posts = getArticles().slice(0, 6);
  const picks = featuredPerGroup();
  const homePromo = promosFor("home")[0];
  return (
    <>
      <section className="hero hero--lp">
        <div className="wrap hero__grid">
          <div>
            <h1>Lichtplan maken voor uw bedrijfspand.</h1>
            <p className="hero__lede">
              Teken uw ruimtes in en zie binnen tien minuten hoeveel armaturen u nodig heeft, waar ze komen en wat het
              kost. Met productlijst en offerte van {site.owner}.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--amber btn--lg" href="/lichtplan/">Start uw lichtplan</Link>
              <a className="btn btn--ghost btn--lg" href="#hoe-het-werkt">Hoe het werkt</a>
            </div>
            <ul className="trust">
              {TRUST.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
          <figure className="hero__visual">
            <Image src={photos.tekentafel.src} alt={photos.tekentafel.alt} width={photos.tekentafel.width} height={photos.tekentafel.height} priority sizes="(max-width: 900px) 100vw, 600px" />
            <figcaption className="hero__result" aria-label="Voorbeeld van een lichtplan">
              <span className="hero__result-label">Voorbeeld · kantoor 12 × 8 m</span>
              <dl>
                <div><dt>Norm</dt><dd>500 lx</dd></div>
                <div><dt>Berekend</dt><dd>{heroEx.r?.achievedLux} lx</dd></div>
                <div><dt>Armaturen</dt><dd>{heroEx.r?.count} × LED-paneel</dd></div>
                <div><dt>Vermogen</dt><dd>{((heroEx.r?.watt ?? 0) / 1000).toLocaleString("nl-NL", { maximumFractionDigits: 2 })} kW</dd></div>
              </dl>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" id="hoe-het-werkt">
        <div className="wrap how">
          <figure>
            <Image src={photos.overleg.src} alt={photos.overleg.alt} width={photos.overleg.width} height={photos.overleg.height} sizes="(max-width: 900px) 100vw, 520px" />
          </figure>
          <div>
            <h2>Van plattegrond naar offerte in drie stappen</h2>
            <p className="lp-muted">Geen software installeren, geen account, geen kennis van lichtberekeningen nodig.</p>
            <ol className="steps">
              {STEPS.map(([t, d]) => (
                <li key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
            <p className="steps__cta"><Link className="btn btn--amber" href="/lichtplan/">Start uw lichtplan</Link></p>
          </div>
        </div>
      </section>

      <section className="section section--steel">
        <div className="wrap">
          <div className="section__head">
            <h2>Een lichtplan voor elke ruimte</h2>
            <p>Per ruimte rekenen we met het lichtniveau dat de norm vraagt, de plafondhoogte en de werkplekken die u intekent.</p>
          </div>
          <div className="spaces">
            {SPACES.map((s) => (
              <Link key={s.title} className="space" href={`/lichtplan/${s.slug}/`}>
                <Image src={photos[s.photo].src} alt={photos[s.photo].alt} width={photos[s.photo].width} height={photos[s.photo].height} sizes="(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 300px" />
                <span className="space__body">
                  <span className="space__title">{s.title}</span>
                  <span className="space__lux">{s.lux}</span>
                  <span className="space__text">{s.text}</span>
                  <span className="space__link">Lichtplan voor uw {s.title.toLowerCase()}</span>
                </span>
              </Link>
            ))}
          </div>
          <div className="photo-band photo-band--spaced">
            {([["terrein", "Buitenterrein en laaddocks"], ["sportveld", "Sportvelden"], ["stal", "Stallen"]] as const).map(([k, t]) => (
              <Link key={k} href={`/lichtplan/${k}/`} className="photo-band__item">
                <figure>
                  <Image src={photos[k].src} alt={photos[k].alt} width={photos[k].width} height={photos[k].height} sizes="(max-width: 760px) 100vw, 380px" />
                  <figcaption>{t}: plan op maat door een specialist</figcaption>
                </figure>
              </Link>
            ))}
          </div>
          <p className="sector-links">
            Ook voor:{" "}
            {SECTORS.filter((x) => !SPACES.some((sp) => sp.slug === x.slug)).map((x, i, a) => (
              <span key={x.slug}><Link href={`/lichtplan/${x.slug}/`}>{x.slug}</Link>{i < a.length - 1 ? ", " : ""}</span>
            ))}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <TrustBar />
        </div>
      </section>

      <WhitepaperCta />

      <section className="section">
        <div className="wrap calc-band">
          <div>
            <h2>Eerst weten wat LED uw pand oplevert?</h2>
            <p>Vul aantal lampen, vermogen en branduren in. U ziet direct de besparing per jaar en de terugverdientijd.</p>
          </div>
          <div className="hero__panel">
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
            {clusters.map((c) => (
              <li key={c.slug}>
                <Link href={clusterHref(c.slug)}>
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
              Richtwaarden voor de verlichtingssterkte op het werkvlak, afgeleid van NEN-EN 12464-1. Een startpunt voor uw
              keuze, geen vervanging van een lichtplan.
            </p>
            <p className="lux__intro"><Link href="/artikelen/lumen-en-lux/">Lumen en lux uitgelegd</Link></p>
          </div>
          <table className="table">
            <thead><tr><th scope="col">Ruimte of taak</th><th scope="col">Richtwaarde</th></tr></thead>
            <tbody>
              {LUX.map(([r, v]) => (<tr key={r}><td>{r}</td><td>{v}</td></tr>))}
            </tbody>
            <caption>Controleer voor uw project altijd de actuele norm en de specifieke taak.</caption>
          </table>
        </div>
      </section>

      <section className="band">
        <div className="wrap band__grid">
          <div>
            <h2>Een project met tientallen of honderden lampen?</h2>
            <p>
              Teken uw pand in en ontvang direct een lichtplan volgens de norm, met productlijst en een indicatieve offerte van{" "}
              {site.owner}.
            </p>
          </div>
          <div className="band__actions">
            <Link className="btn btn--amber" href="/lichtplan/">Maak een lichtplan</Link>
            <Link className="btn btn--ghost" href="/tl-naar-led/">TL vervangen? Naar de keuzehulp</Link>
          </div>
        </div>
      </section>
    </>
  );
}
