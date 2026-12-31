/* eslint-disable @next/next/no-img-element */
import type { Promo } from "@/lib/promos";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

type Props = { promo: Promo; variant?: "inline" | "zijbalk" | "band" };

/**
 * Reclameblok voor Lampgoedkoop Pro. Altijd herkenbaar als aanbod (label + rel="sponsored"),
 * zodat de redactionele tekst van het blog geloofwaardig blijft.
 */
export function PromoBlock({ promo, variant = "inline" }: Props) {
  const products = variant === "zijbalk" ? promo.products.slice(0, 1) : promo.products.slice(0, 3);
  return (
    <aside className={`promo promo--${variant}`} aria-label={`Aanbod: ${promo.title}`} data-promo={promo.id}>
      <div className="promo__head">
        <p className="promo__label">
          <span>{promo.label}</span>
          <span className="promo__by">Lampgoedkoop Pro</span>
        </p>
        <h2 className="promo__title">{promo.title}</h2>
        {promo.text && <p className="promo__text">{promo.text}</p>}
      </div>
      {products.length > 0 && (
        <ul className="promo__products">
          {products.map((p) => (
            <li key={p.key} className="promo__item">
              <a href={p.url} rel="sponsored noopener" className="promo__link" data-meting={p.name}>
                <span className="promo__media">{p.image && <img src={p.image} alt="" width={96} height={96} loading="lazy" />}</span>
                <span className="promo__name">{p.name}</span>
                {p.specs.length > 0 && <span className="promo__specs">{p.specs.join(" · ")}</span>}
                <span className="promo__price">
                  {p.price != null ? eur.format(p.price) : "Prijs op aanvraag"}
                  {p.price != null && <small> excl. btw</small>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {promo.cta && (
        <a className="btn btn--amber promo__cta" href={promo.cta.url} rel="sponsored noopener">
          {promo.cta.text}
        </a>
      )}
    </aside>
  );
}
