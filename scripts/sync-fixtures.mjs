// Bouwt content/fixtures.json: de armaturen die de lichtplan-tool mag inzetten.
//   node scripts/sync-fixtures.mjs
//
// Bronnen (openbare Magento GraphQL-API's):
//  - gloeilampgoedkoop.nl: Lighto LED TL + armatuur (IP65, waterdicht)
//  - meerdanlicht.nl:      Lighto LED downlights
//  - samengestelde armaturen uit losse artikelen (COMBOS): Lighto waterdicht TL-armatuur zonder buizen
//    (gloeilampgoedkoop) + Lighto LED TL-buis, en Lighto inbouwspot kantelbaar (meerdanlicht) + Lighto
//    GU10 LED-lamp, en Lighto railverlichting (rail + railspots + GU10 LED-lamp). De offerte krijgt een regel per onderdeel; de buis/lamp volgt de gekozen lichtkleur.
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
  sku: null, lumenEstimated: true, price: null, inStock: false, url: null, source: null, onRequest: true,
  // Illustratie (geen productfoto): deze armaturen leveren we op aanvraag.
  image: `/images/armaturen/${f.kind}.png`, ...f,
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

// ---- Samengestelde armaturen ----
const products = JSON.parse(fs.readFileSync(new URL("../content/products.json", import.meta.url), "utf8"));
const group = (slug) => products.groups.find((g) => g.slug === slug)?.products ?? [];
const KELVIN = { 830: 3000, 840: 4000, 865: 6500 };
const part = (p, qty = 1) => ({ sku: p.sku, name: p.name, qty, price: p.price ?? null, url: p.url ?? null, inStock: Boolean(p.inStock), image: p.image ?? null });
const fromItem = (shop, i) => ({
  sku: i.sku, name: i.name, price: i.price_range?.minimum_price?.final_price?.value ?? null,
  url: `${shop}/${i.url_key}${i.url_suffix ?? ".html"}`, inStock: i.stock_status === "IN_STOCK", image: i.small_image?.url ?? null,
});

// Lighto LED TL-buizen (Lighto, EM/Mains), per lengte de krachtigste uitvoering, met varianten per lichtkleur.
const GLG = "https://gloeilampgoedkoop.nl";
const tubes150 = (await search(GLG, "Lighto LED TL Buis T8 150cm"))
  .filter((i) => /^Lighto \| LED TL Buis \| T8 \| \d+W \| 150cm/i.test(i.name))
  .map((i) => ({ ...fromItem(GLG, i), watt: num(/\| (\d+)W/i, i.name), lumen: null, length: 150, kelvin: KELVIN[num(/-(\d{3})$/, i.sku)] ?? 4000 }));
const tubes = [...group("led-tl-t8").filter((p) => p.brand === "Lighto" && /EM\/Mains/i.test(p.name)), ...tubes150];
function tubeFor(length) {
  const list = tubes.filter((t) => t.length === length);
  if (!list.length) return null;
  const maxLm = Math.max(...list.map((t) => t.lumen ?? 0));
  const top = list.filter((t) => (t.lumen ?? 0) === maxLm);
  const pick = (k) => top.filter((t) => t.kelvin === k).sort((a, b) => Number(b.inStock) - Number(a.inStock))[0];
  const base = pick(4000) ?? top[0];
  const variants = {};
  for (const k of [3000, 4000, 5000, 6500]) {
    const v = pick(k) ?? (k === 5000 ? pick(4000) : null);
    if (v) variants[k] = { sku: v.sku, name: v.name, price: v.price ?? null, url: v.url ?? null, inStock: Boolean(v.inStock), image: v.image ?? null };
  }
  return { base, variants };
}

const combos = [];
const housings = (await search(GLG, "Lighto LED TL Armatuur")).filter((i) => /^Lighto \| LED TL Armatuur \|/i.test(i.name));
for (const i of housings) {
  const h = fromItem(GLG, i);
  const n = num(/\|\s*(\d)x\d+W/i, i.name) ?? 1;
  const len = num(/(\d+)\s*cm/i, i.name);
  const t = tubeFor(len);
  if (!t) { console.warn(`geen buis voor ${i.name}`); continue; }
  const watt = n * (t.base.watt ?? 0);
  // Lichtstroom: buisopgave x aantal; zonder opgave (150 cm) 110 lm/W. Verlies in de kap is niet bekend: geschat.
  const lumen = Math.round(n * (t.base.lumen ?? (t.base.watt ?? 0) * 110));
  combos.push({
    id: `waterdicht-${h.sku}-buis`.toLowerCase(), sku: null, kind: "waterdicht",
    name: `Lighto waterdicht armatuur IP65 | ${n}x T8 LED ${len} cm | ${watt}W | met Lighto LED TL-buis`,
    watt, lumen, lumenEstimated: true, ip: 65, ugr19: false, mounts: ["opbouw", "pendel"], minHeight: 2.4, maxHeight: 6, distribution: "breed",
    price: Math.round(((h.price ?? 0) + n * (t.base.price ?? 0)) * 100) / 100,
    inStock: h.inStock && t.base.inStock, url: h.url, image: h.image, source: GLG, onRequest: false,
    parts: [part(h), { ...part(t.base, n), variants: t.variants }],
  });
}

// Inbouwspot kantelbaar (meerdanlicht, per stuk) + Lighto GU10 LED-lamp 4W dimbaar (gloeilampgoedkoop).
const MDL = "https://meerdanlicht.nl";
const spotHousing = (await search(MDL, "Lighto Inbouwspot kantelbaar wit rond"))
  .find((i) => /^Lighto \| Inbouwspot kantelbaar wit rond \| Met GU10 Fitting$/i.test(i.name));
const gu10 = group("gu10-spots").filter((p) => p.brand === "Lighto" && /\| 4W \| 345lm \|.*Dimbaar/i.test(p.name));
const lamp = gu10.find((p) => p.kelvin === 3000) ?? gu10[0];
if (spotHousing && lamp) {
  const h = fromItem(MDL, spotHousing);
  const variants = {};
  for (const k of [3000, 4000, 5000, 6500]) {
    // Lighto GU10 4W is er in 2700 K en 3000 K; bij koelere keuze blijft het 3000 K.
    const v = gu10.find((p) => p.kelvin === k) ?? lamp;
    variants[k] = { sku: v.sku, name: v.name, price: v.price ?? null, url: v.url ?? null, inStock: Boolean(v.inStock), image: v.image ?? null };
  }
  combos.push({
    id: `spot-${h.sku}-gu10`.toLowerCase(), sku: null, kind: "spot",
    name: "Lighto inbouwspot kantelbaar wit | GU10 | met Lighto LED-spot 4W 345 lm dimbaar",
    watt: lamp.watt ?? 4, lumen: lamp.lumen ?? 345, lumenEstimated: false, ip: 20, ugr19: false, mounts: ["inbouw"],
    minHeight: 2.2, maxHeight: 3.5, distribution: "smal",
    price: Math.round(((h.price ?? 0) + (lamp.price ?? 0)) * 100) / 100,
    inStock: h.inStock && Boolean(lamp.inStock), url: h.url, image: h.image, source: MDL, onRequest: false,
    parts: [part(h), { ...part(lamp), variants }],
  });
} else console.warn("inbouwspot of GU10-lamp niet gevonden");
// Railverlichting (meerdanlicht): Lighto 1-fase rail 100 cm met voeding en eindkap + 2 Lighto railspots GU10
// + 2 Lighto GU10 LED-lampen 4W 345 lm (dezelfde lamp als bij de inbouwspot). De kant-en-klare railsets
// noemen geen wattage of lichtstroom van de spots; daarom rekenen we met losse onderdelen.
// Rail in wit of zwart; spot naar keuze (basis of LED-railspot ⌀40, ⌀44, ⌀56, alle met GU10-fitting) in dezelfde kleur.
// styles: de klant kiest kleur en spot in de tool; de berekening (lamp, lumen) blijft gelijk.
const RAIL_SPOTS = {
  basis: (c) => new RegExp(`^Lighto \\| 1-Fase Railspot \\| GU10 fitting 35mm \\| ${c}$`, "i"),
  d56: (c) => new RegExp(`^Lighto \\| LED \\| 1-Fase Railspot \\| GU10 fitting 35mm \\| ⌀56 \\| ${c}$`, "i"),
  d44: (c) => new RegExp(`^Lighto \\| LED \\| 1-Fase Railspot \\| GU10 fitting 35mm \\| ⌀44 \\| ${c}$`, "i"),
  d40: (c) => new RegExp(`^Lighto \\| LED \\| 1-Fase Railspot \\| GU10 fitting 35mm \\| ⌀40 \\| ${c}$`, "i"),
};
const railItems = [
  ...(await search(MDL, "Lighto 1-Fase Rails 100cm")),
  ...(await search(MDL, "Lighto 1-Fase Railspot GU10")),
  ...(await search(MDL, "Lighto LED 1-Fase Railspot GU10")),
];
const pick = (re) => { const i = railItems.find((x) => re.test(x.name)); return i ? fromItem(MDL, i) : null; };
const railByColor = {};
const spotByStyle = {};
for (const [key, c] of [["wit", "Wit"], ["zwart", "Zwart"]]) {
  const r = pick(new RegExp(`^Lighto \\| 1-Fase Rails \\| 100cm \\| ${c} \\| Met voeding en eindkap$`, "i"));
  if (r) railByColor[key] = r;
  for (const [sk, re] of Object.entries(RAIL_SPOTS)) { const sp = pick(re(c)); if (sp) spotByStyle[`${sk}-${key}`] = sp; }
}
const r = railByColor.wit;
const s = spotByStyle["basis-wit"];
if (r && s && lamp) {
  const variants = {};
  for (const k of [3000, 4000, 5000, 6500]) {
    const v = gu10.find((p) => p.kelvin === k) ?? lamp;
    variants[k] = { sku: v.sku, name: v.name, price: v.price ?? null, url: v.url ?? null, inStock: Boolean(v.inStock), image: v.image ?? null };
  }
  const style = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { sku: v.sku, name: v.name, price: v.price ?? null, url: v.url ?? null, inStock: Boolean(v.inStock), image: v.image ?? null }]));
  console.log(`rail: kleuren ${Object.keys(railByColor).join(", ")}; spots ${Object.keys(spotByStyle).join(", ")}`);
  combos.push({
    id: `rail-${r.sku}-2x-gu10`.toLowerCase(), sku: null, kind: "rail",
    name: "Lighto railverlichting 1-fase | rail 100 cm met voeding | 2 railspots GU10 met Lighto LED-spot 4W 345 lm",
    watt: 2 * (lamp.watt ?? 4), lumen: 2 * (lamp.lumen ?? 345), lumenEstimated: false, ip: 20, ugr19: false, mounts: ["opbouw"],
    minHeight: 2.2, maxHeight: 4, distribution: "smal",
    price: Math.round(((r.price ?? 0) + 2 * ((s.price ?? 0) + (lamp.price ?? 0))) * 100) / 100,
    inStock: r.inStock && s.inStock && Boolean(lamp.inStock), url: r.url, image: s.image ?? r.image, source: MDL, onRequest: false,
    parts: [
      { ...part(r), styleBy: "railColor", styles: style(railByColor) },
      { ...part(s, 2), styleBy: "railSpot", styles: style(spotByStyle) },
      { ...part(lamp, 2), variants },
    ],
  });
} else console.warn("rail, railspot of GU10-lamp niet gevonden");
fixtures.push(...combos);
console.log(`samengesteld: ${combos.length} armaturen`);

fixtures.push(...GENERIC);
fs.writeFileSync(
  new URL("../content/fixtures.json", import.meta.url),
  JSON.stringify({ fetchedAt: new Date().toISOString().slice(0, 10), fixtures }, null, 2) + "\n",
);
console.log(`Geschreven: ${fixtures.length} armaturen (${GENERIC.length} op aanvraag)`);
