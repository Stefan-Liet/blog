# Reclameblokken (promoties)

Alle blokken staan in `content/promoties.json`. Een wijziging daar committen is genoeg; na de deploy staat het blok live.
Pagina's worden dagelijks opnieuw opgebouwd, dus blokken met `van`/`tot` wisselen vanzelf.

## Velden

| veld | verplicht | betekenis |
|---|---|---|
| `id` | ja | unieke naam, komt terug als `utm_campaign` in Analytics |
| `actief` | nee | `false` zet het blok uit |
| `van`, `tot` | nee | datum `JJJJ-MM-DD`, beide dagen inclusief |
| `label` | nee | bovenregel, bijv. "Aanbieding" (standaard "Van Lampgoedkoop Pro") |
| `titel`, `tekst` | titel ja | kop en korte toelichting |
| `producten` | nee | max. 3 (zijbalk: 1). Een SKU uit `content/products.json`, of een eigen object: `{ "naam", "url", "afbeelding", "prijs", "specs": [] }`. `prijs` is excl. btw; prijzen van SKU's worden automatisch omgerekend naar excl. btw. |
| `knop` | nee | `{ "tekst", "url" }` |
| `plekken` | ja | `artikel-midden`, `artikel-zijbalk`, `home` |
| `onderwerpen` | nee | alleen tonen bij artikelen uit deze clusters, bijv. `["toepassingen"]`; leeg = overal |

## Plaatsing in een artikel

- Automatisch: de eerste actieve promotie met plek `artikel-midden` komt vóór de middelste tussenkop.
- Handmatig: zet `[[promo:id]]` op een eigen regel in het markdown-bestand. Dan vervalt de automatische plaatsing in dat artikel.

Alle links krijgen `utm_source=lampenwijzer&utm_medium=promo&utm_campaign=<id>&utm_content=<plek>` en `rel="sponsored"`.
