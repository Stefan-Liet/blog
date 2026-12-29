import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LichtplanBand } from "@/components/LichtplanBand";
import Link from "next/link";
import { comparable, getGroups, GROUP_INFO } from "@/lib/products";

export const metadata: Metadata = pageMeta("/producten/", { title: "Producten vergelijken", description: "LED TL-buizen, LED PL-lampen en GU10-spots naast elkaar op vermogen, lichtstroom, lumen per watt en prijs." });

export default function Page() {
  const groups = getGroups();
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Producten vergelijken</h1>
          <p>Vervangers per lamptype naast elkaar, op specificaties die u kunt controleren.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ol className="index">
            {groups.map((g, i) => (
              <li key={g.slug}>
                <Link href={`/producten/${g.slug}/`}>
                  <span className="index__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="index__title">{g.title}</span>
                  <span className="index__short">
                    {comparable(g).length} producten. {GROUP_INFO[g.slug]?.intro.split(".")[0]}.
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <LichtplanBand
        title="Weten hoeveel u er nodig heeft?"
        text="Teken uw ruimtes in en zie het aantal armaturen, de plaats en het verbruik. Met productlijst en indicatieve offerte."
        cta="Bereken met een lichtplan"
      />
    </>
  );
}
