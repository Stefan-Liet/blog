import Link from "next/link";

/** Verwijzing naar de lichtplantool, de belangrijkste pagina van de site. Voor pagina's zonder eigen lichtplanblok. */
export function LichtplanBand({ title, text, cta }: { title: string; text: string; cta: string }) {
  return (
    <section className="band">
      <div className="wrap band__grid">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <div className="band__actions">
          <Link className="btn btn--amber btn--lg" href="/lichtplan/">{cta}</Link>
        </div>
      </div>
    </section>
  );
}
