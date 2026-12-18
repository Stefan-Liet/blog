/* eslint-disable @next/next/no-img-element */
import { cardTitle, efficacy, exVat, type Product } from "@/lib/products";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const n = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });

type Props = { product: Product; label?: string; compact?: boolean };

export function ProductCard({ product: p, label, compact = false }: Props) {
  const eff = efficacy(p);
  return (
    <article className={`pcard${compact ? " pcard--compact" : ""}`}>
      <div className="pcard__media">
        {p.image && <img src={p.image} alt={cardTitle(p)} width={240} height={240} loading="lazy" />}
      </div>
      <div className="pcard__body">
        {label && <p className="pcard__label">{label}</p>}
        <h3 className="pcard__title">{cardTitle(p)}</h3>
        <ul className="pcard__specs">
          {p.watt != null && <li>{n.format(p.watt)} W</li>}
          {p.lumen != null && <li>{n.format(p.lumen)} lm</li>}
          {eff != null && <li>{eff} lm/W</li>}
          {p.colour && <li>{p.colour}</li>}
        </ul>
        {p.replaces && <p className="pcard__replaces">{p.replaces.replace(/^vervangt/i, "Vervangt")}</p>}
        <div className="pcard__buy">
          <p className="pcard__price">
            {p.price != null ? eur.format(exVat(p.price)!) : "Prijs op aanvraag"}
            {p.price != null && <span className="pcard__vat">excl. btw</span>}
          </p>
          <a className="btn btn--blue pcard__btn" href={p.url} rel="noopener">Bekijk product</a>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ children }: { children: React.ReactNode }) {
  return <div className="pgrid">{children}</div>;
}
