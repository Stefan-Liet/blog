// Rendert scripts/whitepaper/checklist.html naar de PDF in public/downloads.
// Gebruik: node scripts/build-whitepaper.cjs  (Playwright moet beschikbaar zijn)
const { chromium } = require("playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

(async () => {
  const out = path.join(__dirname, "..", "public", "downloads", "checklist-verlichting-energiebesparingsplicht-2027.pdf");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(__dirname, "whitepaper", "checklist.html")).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log("PDF:", out);
})();
