// Haalt productgegevens op uit de openbare Magento GraphQL-API van gloeilampgoedkoop.nl
// en schrijft ze naar content/products.json. Draai opnieuw om prijzen en assortiment te verversen:
//   node scripts/sync-products.mjs
import fs from "node:fs";

const SHOP = "https://gloeilampgoedkoop.nl";

export const GROUPS = [
  { slug: "led-tl-t8", category: "led-tl/t8-led-tl-buizen", title: "LED TL-buizen T8" },
  { slug: "led-tl-t5", category: "led-tl/t5-led-tl-buizen", title: "LED TL-buizen T5" },
  { slug: "led-pl-c", category: "led-pl/led-pl-c-lampen", title: "LED PL-C-lampen" },
  { slug: "led-pl-s", category: "led-pl/led-pl-s-lampen", title: "LED PL-S-lampen" },
  { slug: "led-pl-l", category: "led-pl/led-pl-l-lampen", title: "LED PL-L-lampen" },
  { slug: "gu10-spots", category: "led/gu10-spots", title: "LED GU10-spots" },
  // Alleen losse lampen van het eigen merk; de productpagina's noemen ze dimbaar via de app.
  { slug: "slimme-led-lampen", category: "smart", title: "Slimme LED-lampen", only: /^Lighto \| Slimme LED(?!.*\d+ stuks)/i, dimmable: true },
];

const QUERY = (cat, page) => `{
  products(filter:{category_url_path:{eq:"${cat}"}}, pageSize:50, currentPage:${page}) {
    total_count
    page_info { total_pages }
    items {
      sku name url_key url_suffix stock_status
      price_range { minimum_price { final_price { value currency } } }
      small_image { url }
    }
  }
}`;

async function fetchCategory(cat) {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${SHOP}/graphql`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Store: "default" },
      body: JSON.stringify({ query: QUERY(cat, page) }),
    });
    const json = await res.json();
    if (json.errors) throw new Error(`${cat}: ${JSON.stringify(json.errors)}`);
    const p = json.data.products;
    items.push(...p.items);
    if (page >= p.page_info.total_pages) break;
  }
  return items;
}

const num = (re, s) => {
  const m = s.match(re);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
};

function kelvinOf(s) {
  const k = s.match(/\b(\d{4})\s?K\b/);
  if (k) return parseInt(k[1], 10);
  const code = s.match(/\|\s*[89](\d)(\d)\b/);
  return code ? parseInt(code[1] + code[2], 10) * 100 : null;
}

// Bekende fouten in de webshopnaam: de lengte in de naam past niet bij het
// vervangen vermogen. Lengte niet tonen tot de naam in de shop is gecorrigeerd.
const BAD_LENGTH = new Set(["700028", "700024"]);

function parse(item) {
  const parts = item.name.split("|").map((s) => s.trim()).filter(Boolean);
  const brand = parts[0];
  const all = item.name;
  return {
    sku: item.sku,
    name: item.name,
    brand,
    specs: parts.slice(1),
    watt: num(/(?:^|\|)\s*(\d+(?:[.,]\d+)?)\s*W\b/i, all),
    lumen: num(/(\d+(?:[.,]\d+)?)\s*(?:lm|lumen)\b/i, all),
    length: BAD_LENGTH.has(item.sku) ? null : num(/(\d+(?:[.,]\d+)?)\s*cm\b/i, all),
    colour: parts.find((p) => /^(8|9)\d\d\b(?!\s*(?:lm|lumen))|\d{4}K/.test(p)) ?? null,
    kelvin: kelvinOf(all),
    fitting: parts.find((p) => /^(T5|T8|G23|2G7|G24[dq]-\d|GX24[dq]-\d|2G11|GU10|E27|E14)/i.test(p))?.replace(/ Fitting$/i, "") ?? null,
    driver: parts.find((p) => /^(EM|HF|Mains)/i.test(p)) ?? null,
    dimmable: /\bdimbaar\b/i.test(all),
    replaces: (parts.find((p) => /^vervangt/i.test(p)) || null),
    price: item.price_range?.minimum_price?.final_price?.value ?? null,
    inStock: item.stock_status === "IN_STOCK",
    image: item.small_image?.url ?? null,
    url: `${SHOP}/${item.url_key}${item.url_suffix ?? ".html"}`,
  };
}

// Met een groep als argument wordt alleen die groep ververst: node scripts/sync-products.mjs slimme-led-lampen
const old = JSON.parse(fs.readFileSync(new URL("../content/products.json", import.meta.url), "utf8"));
const out = { source: SHOP, fetchedAt: process.argv[2] ? old.fetchedAt : new Date().toISOString().slice(0, 10), groups: [] };
for (const g of GROUPS) {
  if (process.argv[2] && process.argv[2] !== g.slug) {
    out.groups.push(old.groups.find((o) => o.slug === g.slug));
    continue;
  }
  const { only, dimmable, ...group } = g;
  const items = (await fetchCategory(g.category)).filter((i) => !only || only.test(i.name)).map(parse).map((p) => (dimmable ? { ...p, dimmable } : p));
  console.log(`${g.slug}: ${items.length} producten`);
  out.groups.push({ ...group, fetchedAt: new Date().toISOString().slice(0, 10), products: items });
}
fs.writeFileSync(new URL("../content/products.json", import.meta.url), JSON.stringify(out, null, 2));
console.log("Geschreven: content/products.json");
