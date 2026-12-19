import Link from "next/link";

/** Verwijzing naar de whitepaper (e-mail in ruil voor de PDF). */
export function WhitepaperCta() {
  return (
    <section className="band wp-band">
      <div className="wrap band__grid">
        <div>
          <p className="eyebrow eyebrow--inverse">Gratis whitepaper · PDF</p>
          <h2>Checklist verlichting en energie&shy;besparingsplicht 2027</h2>
          <p>
            Welke verlichtingsmaatregelen verplicht zijn, wat u moet melden bij de informatieplicht van 2027 en hoe u in tien stappen
            uw verlichting op orde krijgt. Met rekenvoorbeelden en normtabel.
          </p>
        </div>
        <div className="band__actions">
          <Link className="btn btn--amber btn--lg" href="/whitepaper/">Download de checklist</Link>
        </div>
      </div>
    </section>
  );
}
