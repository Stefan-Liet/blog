import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { site } from "@/lib/site";
import { TermLinks } from "@/components/TermLinks";

export const metadata: Metadata = {
  title: "LED-besparingscalculator",
  description: "Bereken wat het vervangen van TL-, PL- of halogeenverlichting door LED uw bedrijf per jaar bespaart.",
  alternates: { canonical: "/calculators/led-besparing/" },
};

export default function Page() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>LED-besparingscalculator</h1>
          <p>Vul uw huidige situatie in. De uitkomst laat zien wat overstappen op LED per jaar en over vijf jaar aan energie scheelt.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap calc-page">
          <Calculator proUrl={site.proUrl} />
          <TermLinks slugs={["branduren", "lichtrendement", "voorschakelapparaat", "terugverdientijd", "energiebesparingsplicht"]} />
        </div>
      </section>
    </>
  );
}
