// Meldt nieuwe, gewijzigde en verdwenen pagina's via IndexNow aan bij Bing (en de andere deelnemers).
// Vergelijkt de live pagina's uit de sitemap met de stand van de vorige keer; zonder vorige stand gaat alles mee.
//
//   node scripts/indexnow.mjs --dry-run          alleen tonen wat er aangemeld zou worden
//   node scripts/indexnow.mjs                    aanmelden
//   node scripts/indexnow.mjs --wait-for <sha>   eerst wachten tot deze commit live staat
//
// De sleutel is geen geheim: IndexNow controleert hem via het openbare bestand public/<sleutel>.txt.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const KEY = "3ce164c1850a3c64dbdc7ba34f984de4";
const SITE = "https://www.lampenwijzer.nl";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const STATE = ".indexnow/state.json";
const WAIT_MINUTES = 15;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const waitFor = args.includes("--wait-for") ? args[args.indexOf("--wait-for") + 1] : null;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url) => fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { "cache-control": "no-cache" } });

async function waitUntilLive(sha) {
  const end = Date.now() + WAIT_MINUTES * 60_000;
  while (Date.now() < end) {
    const live = await get(`${SITE}/version.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (live?.commit === sha) return;
    await sleep(10_000);
  }
  throw new Error(`Commit ${sha} staat na ${WAIT_MINUTES} minuten nog niet live; niets aangemeld.`);
}

/** Vingerafdruk van titel, beschrijving en leesbare tekst. Scripts en bestandsnamen wisselen per build en tellen niet mee. */
function fingerprint(html) {
  const title = html.match(/<title>([^<]*)/)?.[1] ?? "";
  const description = html.match(/<meta name="description" content="([^"]*)/)?.[1] ?? "";
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
  const text = main.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return createHash("sha256").update([title, description, text].join("\n")).digest("hex").slice(0, 16);
}

async function readSite() {
  const res = await get(`${SITE}/sitemap.xml`);
  if (!res.ok) throw new Error(`Sitemap geeft status ${res.status}.`);
  const urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urls.length) throw new Error("Geen adressen in de sitemap.");

  const state = {};
  const queue = [...urls];
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let url; (url = queue.shift()); ) {
        const page = await get(url);
        if (page.status !== 200) throw new Error(`${url} geeft status ${page.status}.`);
        state[url] = fingerprint(await page.text());
      }
    }),
  );
  return state;
}

if (waitFor) await waitUntilLive(waitFor);

const before = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
const now = await readSite();
const changed = Object.keys(now).filter((url) => now[url] !== before[url]);
const removed = Object.keys(before).filter((url) => !(url in now));
const urlList = [...changed, ...removed].sort();

console.log(`${Object.keys(now).length} pagina's bekeken: ${changed.length} nieuw of gewijzigd, ${removed.length} verdwenen.`);
for (const url of urlList) console.log(`  ${url}`);

if (!dryRun) {
  if (urlList.length) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      signal: AbortSignal.timeout(30_000),
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
    });
    // 200: ontvangen. 202: ontvangen, de sleutel wordt nog gecontroleerd.
    if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow geeft status ${res.status}: ${(await res.text()).slice(0, 300)}`);
    console.log(`Aangemeld bij IndexNow (status ${res.status}).`);
  }
  // Pas bewaren als de aanmelding gelukt is, zodat een mislukte aanmelding de volgende keer opnieuw meegaat.
  mkdirSync(dirname(STATE), { recursive: true });
  writeFileSync(STATE, JSON.stringify(now, null, 1));
}
