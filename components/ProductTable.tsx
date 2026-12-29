/* eslint-disable @next/next/no-img-element */
import { efficacy, type Product, exVat } from "@/lib/products";

const eur = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const n = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });

export function ProductTable({ products, caption }: { products: Product[]; caption?: string }) {
  const replaces = products.some((p) => p.replaces);
  return (
    <div className="ptable-wrap">
      <table className="ptable">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Vermogen</th>
            <th scope="col">Lichtstroom</th>
            <th scope="col">lm per W</th>
            <th scope="col">Lichtkleur</th>
            {replaces && <th scope="col">Vervangt</th>}
            <th scope="col">Prijs</th>
            <th scope="col"><span className="sr-only">Link</span></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.sku}>
              <td>
                <div className="ptable__product">
                  {p.image && <img src={p.image} alt="" width={56} height={56} loading="lazy" />}
                  <div>
                    <p className="ptable__name">{p.brand} {[p.fitting, p.length ? `${p.length} cm` : null].filter(Boolean).join(" ")}</p>
                    <p className="ptable__sub">
                      {[/^Slimme/.test(p.specs[0] ?? "") ? p.specs[2] : null, p.driver, p.dimmable ? "dimbaar" : null, `art. ${p.sku}`].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </div>
              </td>
              <td>{p.watt != null ? `${n.format(p.watt)} W` : "onbekend"}</td>
              <td>{p.lumen != null ? `${n.format(p.lumen)} lm` : "onbekend"}</td>
              <td className="ptable__eff">{efficacy(p) ?? "onbekend"}</td>
              <td>{p.colour ?? "onbekend"}</td>
              {replaces && <td>{p.replaces?.replace(/^vervangt\s*/i, "") ?? "onbekend"}</td>}
              <td>
                {p.price != null ? eur.format(exVat(p.price)!) : "op aanvraag"}
                {!p.inStock && <span className="ptable__stock">niet op voorraad</span>}
              </td>
              <td>
                <a className="ptable__link" href={p.url} rel="noopener" aria-label={`Bekijk ${p.name}`}>Bekijk</a>
              </td>
            </tr>
          ))}
        </tbody>
        {caption && <caption>{caption}</caption>}
      </table>
    </div>
  );
}
