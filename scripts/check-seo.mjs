// Controleert na elke build alle pagina's uit de sitemap: titel, beschrijving, H1, canonical, interne links en de
// link naar het lichtplan. Bij een fout stopt de build, zodat er niets met kapotte metadata live gaat.
import fs from "node:fs";
import path from "node:path";

const APP = path.join(process.cwd(), ".next", "server", "app");
const MAIN = "/lichtplan/";
const decode = (s) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const sitemap = fs.readFileSync(path.join(APP, "sitemap.xml.body"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
const paths = new Set(urls.map((u) => u.pathname));
const extra = new Set(["/huisstijl/"]);
const errors = [];
const titles = new Map();
const descs = new Map();

for (const url of urls) {
  const p = url.pathname;
  const err = (m) => errors.push(`${p}: ${m}`);
  const file = path.join(APP, p === "/" ? "index.html" : `${p.replace(/^\/|\/$/g, "")}.html`);
  if (!fs.existsSync(file)) { err("staat in de sitemap maar is niet gebouwd"); continue; }
  const html = fs.readFileSync(file, "utf8");
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  if (!title || title.length > 60) err(`titel heeft ${title.length} tekens (1 t/m 60): ${title}`);
  if (desc.length < 110 || desc.length > 155) err(`beschrijving heeft ${desc.length} tekens (110 t/m 155): ${desc}`);
  if (titles.has(title)) err(`zelfde titel als ${titles.get(title)}`);
  if (descs.has(desc)) err(`zelfde beschrijving als ${descs.get(desc)}`);
  titles.set(title, p);
  descs.set(desc, p);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!canonical || new URL(canonical).pathname !== p) err(`canonical is ${canonical}`);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) err(`${h1} H1-koppen`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(json); } catch { err("structured data is geen geldige JSON"); }
  }
  for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"#?]*)/g)) {
    if (/\.[a-z]+$/.test(href)) continue;
    if (!paths.has(href) && !extra.has(href)) err(`link naar onbekende of doorverwezen pagina ${href}`);
  }
}

// Elk artikel en elk begrip linkt in de eigen tekst naar het lichtplan, los van knoppen en vaste blokken.
for (const dir of ["artikelen", "kennisbank"]) {
  const base = path.join(process.cwd(), "content", dir);
  for (const f of fs.readdirSync(base).filter((x) => x.endsWith(".md"))) {
    if (!fs.readFileSync(path.join(base, f), "utf8").includes(`](${MAIN})`)) errors.push(`content/${dir}/${f}: geen tekstlink naar ${MAIN}`);
  }
}

if (errors.length) {
  console.error(`SEO-controle: ${errors.length} fout(en)\n- ${[...new Set(errors)].join("\n- ")}`);
  process.exit(1);
}
console.log(`SEO-controle: ${urls.length} pagina's in orde.`);
