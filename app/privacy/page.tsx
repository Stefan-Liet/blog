import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacyverklaring",
  description: "Hoe Lampenwijzer en Lampgoedkoop Pro omgaan met je gegevens, onder meer bij de lichtplan-tool.",
  alternates: { canonical: "/privacy/" },
};

export default function Page() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Privacyverklaring</h1>
          <p>Lampenwijzer is een initiatief van {site.owner}. Hier lees je welke gegevens we verwerken en waarom.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap prose">
          <h2>Lichtplan-tool</h2>
          <p>
            Als je een lichtplan aanvraagt, verwerken we je naam, bedrijfsnaam, e-mailadres, en als je die invult je
            telefoonnummer en opmerkingen. Daarnaast bewaren we de ruimtes en werkplekken die je intekent, het berekende
            lichtplan en, als je die uploadt, je plattegrond.
          </p>
          <p>
            We gebruiken deze gegevens om het lichtplan te maken, het door een specialist te laten controleren, je een offerte
            te sturen en die offerte op te volgen. De grondslag is de uitvoering van je aanvraag (precontractuele maatregelen).
            Verlichtingstips en aanbiedingen sturen we alleen als je daar apart toestemming voor geeft; die toestemming kun je
            altijd intrekken.
          </p>
          <p>
            Je gegevens worden opgeslagen bij onze dienstverleners voor hosting, opslag en e-mail binnen de Europese Unie of
            met passende waarborgen. We verkopen je gegevens niet en delen ze niet met andere partijen voor hun eigen doeleinden.
          </p>
          <h2>Bewaartermijn</h2>
          <p>
            Aanvragen die niet tot een opdracht leiden, verwijderen we uiterlijk twee jaar na de laatste contact. Gegevens van
            klanten bewaren we zo lang als de wet (onder meer de fiscale bewaarplicht) dat vraagt.
          </p>
          <h2>Je rechten</h2>
          <p>
            Je kunt je gegevens inzien, laten corrigeren of laten verwijderen, en bezwaar maken tegen het gebruik ervan. Stuur
            daarvoor een e-mail naar <a href="mailto:stefan@lampgoedkoop.nl">stefan@lampgoedkoop.nl</a>. Ben je het niet eens
            met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.
          </p>
          <h2>Cookies</h2>
          <p>
            De lichtplan-tool bewaart je tekening in de opslag van je eigen browser, zodat je verder kunt waar je gebleven was.
            Die gegevens verlaten je apparaat pas als je het formulier verstuurt.
          </p>
        </div>
      </section>
    </>
  );
}
