import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta("/privacy/", { title: "Privacyverklaring", description: "Hoe Lampenwijzer en Lampgoedkoop Pro omgaan met uw gegevens, onder meer bij de lichtplan-tool." });

export default function Page() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Privacyverklaring</h1>
          <p>Lampenwijzer is een initiatief van {site.owner}. Hier leest u welke gegevens we verwerken en waarom.</p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap prose">
          <h2>Lichtplan-tool</h2>
          <p>
            Als u een lichtplan aanvraagt, verwerken we uw naam, bedrijfsnaam, e-mailadres, en als u die invult uw
            telefoonnummer en opmerkingen. Daarnaast bewaren we de ruimtes en werkplekken die u intekent, het berekende
            lichtplan en, als u die uploadt, uw plattegrond.
          </p>
          <p>
            We gebruiken deze gegevens om het lichtplan te maken, het door een specialist te laten controleren, u een offerte
            te sturen en die offerte op te volgen. De grondslag is de uitvoering van uw aanvraag (precontractuele maatregelen).
            Verlichtingstips en aanbiedingen sturen we alleen als u daar apart toestemming voor geeft; die toestemming kunt u
            altijd intrekken.
          </p>
          <p>
            Uw gegevens worden opgeslagen bij onze dienstverleners voor hosting, opslag en e-mail binnen de Europese Unie of
            met passende waarborgen. We verkopen uw gegevens niet en delen ze niet met andere partijen voor hun eigen doeleinden.
          </p>
          <h2>Bewaartermijn</h2>
          <p>
            Aanvragen die niet tot een opdracht leiden, verwijderen we uiterlijk twee jaar na de laatste contact. Gegevens van
            klanten bewaren we zo lang als de wet (onder meer de fiscale bewaarplicht) dat vraagt.
          </p>
          <h2>Uw rechten</h2>
          <p>
            U kunt uw gegevens inzien, laten corrigeren of laten verwijderen, en bezwaar maken tegen het gebruik ervan. Stuur
            daarvoor een e-mail naar <a href="mailto:stefan@lampgoedkoop.nl">stefan@lampgoedkoop.nl</a>. Bent u het niet eens
            met hoe we met uw gegevens omgaan, dan kunt u een klacht indienen bij de Autoriteit Persoonsgegevens.
          </p>
          <h2>Bezoekcijfers</h2>
          <p>
            Om de site te verbeteren tellen we per pagina hoe vaak die bekeken wordt, hoe ver er gescrold wordt en op welke
            knoppen en links geklikt wordt. We bewaren alleen totalen per dag. Daar horen geen IP-adres, apparaatgegevens of
            kenmerk van de bezoeker bij, dus we kunnen niet zien wie u bent of wat u eerder bekeek. Wat u in een formulier of
            rekenhulp invult, telt niet mee.
          </p>
          <h2>Cookies</h2>
          <p>
            Lampenwijzer plaatst geen cookies voor statistieken of advertenties.
          </p>
          <p>
            De lichtplan-tool bewaart uw tekening in de opslag van uw eigen browser, zodat u verder kunt waar u gebleven was.
            Die gegevens verlaten uw apparaat pas als u het formulier verstuurt.
          </p>
        </div>
      </section>
    </>
  );
}
