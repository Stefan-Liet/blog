import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta("/over/", { title: "Over Lampenwijzer", description: "Wie achter Lampenwijzer zit, hoe we werken en hoe we omgaan met producten en links." });

export default function Page() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Over Lampenwijzer</h1>
          <p>Het platform dat u raadpleegt voordat u verlichting aanschaft.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap prose">
          <h2>Wie zit erachter</h2>
          <p>
            Lampenwijzer is een initiatief van {site.owner}, leverancier van verlichting voor bedrijven. We zijn dus niet
            onafhankelijk en zeggen dat liever meteen. Het team achter Lampenwijzer werkt dagelijks met lampen, fittingen en
            vervangingsvragen van zakelijke klanten. Die kennis delen we hier.
          </p>
          <h2>Hoe we werken</h2>
          <ul>
            <li>Specificaties komen van fabrikanten of uit eigen metingen, en we zeggen welke van de twee.</li>
            <li>We noemen een product alleen de beste als we dat met een transparante vergelijking kunnen onderbouwen.</li>
            <li>Producten van {site.owner} en het eigen merk Lighto zijn herkenbaar als zodanig.</li>
            <li>Links naar externe partijen waar we een vergoeding voor krijgen, markeren we als gesponsord.</li>
            <li>Over regelgeving en energiebesparingsplicht verwijzen we naar officiële bronnen zoals RVO.</li>
          </ul>
          <h2>Contact</h2>
          <p>
            Een vraag over een verlichtingsproject? Neem contact op via <a href={site.proUrl} rel="noopener">{site.owner}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
