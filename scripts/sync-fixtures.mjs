// Bouwt content/fixtures.json: de armaturen die de lichtplan-tool mag inzetten.
//   node scripts/sync-fixtures.mjs
//
// Bronnen (openbare Magento GraphQL-API's):
//  - gloeilampgoedkoop.nl: Lighto LED TL + armatuur (IP65, waterdicht)
//  - meerdanlicht.nl:      Lighto LED downlights
// Daarnaast staan hieronder armatuurtypes die nog niet in een webshop staan (panelen, lichtlijnen,
// highbays). Die krijgen onRequest: true: de tool rekent ermee, de offerte zegt "prijs op aanvraag".
// Vanaf 4 januari 2027 wordt b2b.lampgoedkoop.nl de bron; alleen SOURCES hieronder verandert dan.
import fs from "node:fs";

const SOURCES = [
  { shop: "https://gloeilampgoedkoop.nl", search: "Lighto Armatuur", match: /^Lighto \| LED TL \+ Armatuur/i, kind: "waterdicht" },
  { shop: "https://meerdanlicht.nl", search: "Lighto LED Downlight", match: /^Lighto \| LED Downlight/i, kind: "downlight" },
];

const QUERY = (search, page) => `{
  products(search:${JSON.stringify(search)}, pageSize:50, currentPage:${page}) {
    page_info { total_pages }
    items {
      sku name url_key url_suffix stock_status
      price_range { minimum_price { final_price { value } } }
      small_image { url }
    }
  }
}`;

async function search(shop, q) {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${shop}/graphql`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Store: "default" },
      body: JSON.stringify({ query: QUERY(q, page) }),
    });
    const json = await res.json();
    if (json.errors) throw new Error(`${shop}: ${JSON.stringify(json.errors)}`);
    items.push(...json.data.products.items);
    if (page >= json.data.products.page_info.total_pages) break;
  }
  return items;
}

const num = (re, s) => {
  const m = s.match(re);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
};

function parseWaterdicht(item) {
  // "Lighto | LED TL + Armatuur | T8 | 2x18W | 120cm | IP65 | Waterdicht | vervangt 36W TL buis"
  const n = item.name;
  const tubes = num(/\|\s*(\d)x\d+W/i, n) ?? 1;
  const wPer = num(/\|\s*\dx(\d+(?:[.,]\d+)?)W/i, n);
  const len = num(/(\d+)\s*cm/i, n);
  const watt = wPer ? tubes * wPer : null;
  return {
    watt,
    // Lighto LED TL: ca. 110 lm/W (bron: specificaties T8-buizen in content/products.json).
    lumen: watt ? Math.round(watt * 110) : null,
    lumenEstimated: true,
    ip: 65,
    ugr19: false,
    mounts: ["opbouw", "pendel"],
    minHeight: 2.4,
    maxHeight: 6,
    distribution: "breed",
    lengthCm: len,
  };
}

function parseDownlight(item) {
  // "Lighto | LED Downlight | ø225mm | 3000K Warm Wit | 18W | Rond | Inbouw"
  const n = item.name;
  const watt = num(/\|\s*(\d+(?:[.,]\d+)?)W\b/i, n);
  return {
    watt,
    lumen: watt ? Math.round(watt * 90) : null,
    lumenEstimated: true,
    ip: 20,
    ugr19: false,
    mounts: ["inbouw"],
    minHeight: 2.4,
    maxHeight: 3.5,
    distribution: "breed",
    kelvin: num(/(\d{4})K/i, n),
    diameterMm: num(/ø\s*(\d+)\s*mm/i, n),
  };
}

const GENERIC = [
  {
    id: "paneel-60x60-36w", kind: "paneel", name: "LED-paneel 60x60 cm | 36W | UGR<19 | systeemplafond",
    watt: 36, lumen: 4000, ip: 20, ugr19: true, mounts: ["systeemplafond"], minHeight: 2.4, maxHeight: 4, distribution: "breed", estimatePrice: 45,
  },
  {
    id: "paneel-30x120-40w", kind: "paneel", name: "LED-paneel 30x120 cm | 40W | UGR<19 | opbouw of inleg",
    watt: 40, lumen: 4400, ip: 20, ugr19: true, mounts: ["systeemplafond", "opbouw"], minHeight: 2.4, maxHeight: 4, distribution: "breed", estimatePrice: 55,
  },
  {
    id: "lichtlijn-150-50w", kind: "lichtlijn", name: "LED-lichtlijn 150 cm | 50W | 7000 lm",
    watt: 50, lumen: 7000, ip: 40, ugr19: false, mounts: ["opbouw", "pendel"], minHeight: 3, maxHeight: 9, distribution: "breed", estimatePrice: 90,
  },
  {
    id: "highbay-100w", kind: "highbay", name: "LED-highbay | 100W | 15.000 lm | IP65",
    watt: 100, lumen: 15000, ip: 65, ugr19: false, mounts: ["pendel"], minHeight: 5, maxHeight: 10, distribution: "smal", estimatePrice: 95,
  },
  {
    id: "highbay-150w", kind: "highbay", name: "LED-highbay | 150W | 22.500 lm | IP65",
    watt: 150, lumen: 22500, ip: 65, ugr19: false, mounts: ["pendel"], minHeight: 6, maxHeight: 12, distribution: "smal", estimatePrice: 125,
  },
  {
    id: "highbay-200w", kind: "highbay", name: "LED-highbay | 200W | 30.000 lm | IP65",
    watt: 200, lumen: 30000, ip: 65, ugr19: false, mounts: ["pendel"], minHeight: 8, maxHeight: 16, distribution: "smal", estimatePrice: 160,
  },
].map((f) => ({
  sku: null, lumenEstimated: true, price: null, inStock: false, url: null, image: null, source: null, onRequest: true, ...f,
}));

const fixtures = [];
for (const src of SOURCES) {
  const items = (await search(src.shop, src.search)).filter((i) => src.match.test(i.name));
  for (const item of items) {
    const parsed = src.kind === "waterdicht" ? parseWaterdicht(item) : parseDownlight(item);
    if (!parsed.watt) continue;
    fixtures.push({
      id: `${src.kind}-${item.sku}`.toLowerCase(),
      sku: item.sku,
      kind: src.kind,
      name: item.name,
      ...parsed,
      price: item.price_range?.minimum_price?.final_price?.value ?? null,
      inStock: item.stock_status === "IN_STOCK",
      url: `${src.shop}/${item.url_key}${item.url_suffix ?? ".html"}`,
      image: item.small_image?.url ?? null,
      source: src.shop,
      onRequest: false,
    });
  }
  console.log(`${src.shop}: ${items.length} armaturen`);
}

fixtures.push(...GENERIC);
fs.writeFileSync(
  new URL("../content/fixtures.json", import.meta.url),
  JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), fixtures }, null, 2) + "\n",
);
console.log(`Geschreven: ${fixtures.length} armaturen (${GENERIC.length} op aanvraag)`);
