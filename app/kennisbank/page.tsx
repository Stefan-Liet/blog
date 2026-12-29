import type { Metadata } from "next";
import { LichtplanBand } from "@/components/LichtplanBand";
import Link from "next/link";
import { PostList } from "@/components/PostList";
import { getArticles } from "@/lib/content";
import { GROUPS, getTerms } from "@/lib/glossary";
import { site } from "@/lib/site";

const TITLE = "Kennisbank verlichting: begrippen van lux tot UGR";
const DESC =
  "Alle begrippen achter bedrijfsverlichting kort uitgelegd: lumen, lux, UGR, kleurweergave, onderhoudsfactor, IP-waarde, branduren en meer, met de getallen die u nodig heeft.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/kennisbank/" },
  openGraph: { title: TITLE, description: DESC },
};

export default function KennisbankPage() {
  const terms = getTerms();
  const posts = getArticles().filter((a) => a.cluster === "kennisbank");
  const ld = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "Kennisbank verlichting",
    url: `${site.url}/kennisbank/`,
    inLanguage: "nl-NL",
    hasDefinedTerm: terms.map((t) => ({ "@type": "DefinedTerm", name: t.term, description: t.short, url: `${site.url}/kennisbank/${t.slug}/` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <header className="page-head">
        <div className="wrap">
          <h1>Kennisbank</h1>
          <p>De begrippen achter elke lampkeuze, kort uitgelegd en met de getallen die u nodig heeft. Klik op een begrip voor de uitleg en de toepassing in de praktijk.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap kb">
          <nav className="kb__jump" aria-label="Groepen">
            {GROUPS.map((g) => <a key={g} href={`#${g.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{g}</a>)}
          </nav>
          {GROUPS.map((g) => {
            const list = terms.filter((t) => t.group === g);
            if (!list.length) return null;
            return (
              <div key={g} className="kb__group">
                <h2 id={g.toLowerCase().replace(/[^a-z]+/g, "-")}>{g}</h2>
                <dl className="kb__list">
                  {list.map((t) => (
                    <div key={t.slug} className="kb__item">
                      <dt><Link href={`/kennisbank/${t.slug}/`}>{t.term}</Link></dt>
                      <dd>{t.short}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      </section>
      {posts.length > 0 && (
        <section className="section section--steel">
          <div className="wrap">
            <div className="section__head">
              <h2>Verdiepende artikelen</h2>
              <p>Uitgebreide uitleg over lichtberekening, normen en lichtadvies.</p>
            </div>
            <PostList posts={posts} />
          </div>
        </section>
      )}
      <LichtplanBand
        title="Laat de begrippen voor u rekenen"
        text="De lichtplantool past lux, onderhoudsfactor en reflectie toe op uw eigen ruimtes en laat zien hoeveel armaturen u nodig heeft."
        cta="Bereken uw lichtplan"
      />
    </>
  );
}
