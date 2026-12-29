import { getArticles } from "@/lib/content";
import { getTermLinks } from "@/lib/glossary";
import { getGroups } from "@/lib/products";
import { ROOM_TYPES } from "@/lib/lichtplan/norms";
import { SECTORS, sectorLabel } from "@/lib/sectors";
import { site } from "@/lib/site";

// Samenvatting van de site voor AI-assistenten (llmstxt.org). Wordt bij elke build uit de inhoud opgebouwd.
export const dynamic = "force-static";

const u = (path: string) => `${site.url}${path}`;

export function GET() {
  const tool = SECTORS.filter((s) => s.preset);
  const custom = SECTORS.filter((s) => !s.preset);
  const text = `# Lampenwijzer

> Lampenwijzer (lampenwijzer.nl) is een Nederlands kennisplatform over zakelijke verlichting en een initiatief van ${site.owner}. De belangrijkste tool is de gratis online lichtplanmaker: bedrijven zien daarmee hoeveel armaturen hun pand nodig heeft volgens NEN-EN 12464-1. Alle prijzen zijn exclusief btw.

## Lichtplan maken
- [Gratis lichtplan maken](${u("/lichtplan/")}): online lichtplanmaker voor kantoor, magazijn, bedrijfshal, werkplaats, winkel, school en andere bedrijfsruimtes.

Kort over de lichtplanmaker:
- Voor wie: ondernemers, facility managers en installateurs in Nederland. Niet bedoeld voor woonkamers of andere woonruimtes.
- Kosten: gratis en vrijblijvend, zonder account.
- Invoer: een plattegrond als JPG of PNG, of zelf ruimtes tekenen op een raster. Per ruimte het gebruik, de plafondhoogte en het soort plafond.
- Uitkomst: aantal en plaats van de armaturen, lux per ruimte en per werkplek, verbruik, besparing en een indicatieve offerte. Het volledige plan komt per e-mail.
- Methode: lumenmethode met een puntberekening voor de gelijkmatigheid. Een specialist van ${site.owner} controleert het plan.
- Grenzen: indicatief. Voor een aanbesteding of complexe hal kan een volledige DIALux-berekening nodig zijn.

## Lichtplan per ruimte
${tool.map((s) => `- [Lichtplan ${s.slug}](${u(`/lichtplan/${s.slug}/`)}): ${sectorLabel(s)}, de tool staat al ingesteld op de juiste norm`).join("\n")}

## Plan op maat (aanvraag bij een specialist)
${custom.map((s) => `- [${sectorLabel(s)}](${u(`/lichtplan/${s.slug}/`)})`).join("\n")}

## Rekenhulpen en checks
- [TL naar LED keuzehulp](${u("/tl-naar-led/")}): welke LED-buis past, en LED-buis, ombouw en nieuw armatuur vergeleken op kosten
- [LED-besparingscalculator](${u("/calculators/led-besparing/")}): besparing per jaar en terugverdientijd
- [Lux berekenen](${u("/calculators/lux-berekenen/")}): hoeveel lumen en armaturen een bedrijfsruimte nodig heeft voor de lux uit de norm
- [Lumen naar watt](${u("/calculators/lumen-naar-watt/")}): lumen en watt omrekenen voor LED, TL, spaarlamp, halogeen en gloeilamp
- [Energiebesparingsplicht-check](${u("/energiebesparingsplicht/")}): valt een locatie onder de plicht en welke maatregelen voor verlichting gelden

## Richtwaarden waarmee de lichtplanmaker rekent (NEN-EN 12464-1:2021)
${ROOM_TYPES.map((r) => `- ${r.label}: ${r.lux} lux, UGR maximaal ${r.ugr}, Ra minimaal ${r.ra}`).join("\n")}

## Artikelen
${getArticles().map((a) => `- [${a.title}](${u(`/artikelen/${a.slug}/`)}): ${a.description}`).join("\n")}

## Begrippen
${getTermLinks().map((t) => `- [${t.term}](${u(t.href)}): ${t.short}`).join("\n")}

## Producten vergelijken
${getGroups().map((g) => `- [${g.title}](${u(`/producten/${g.slug}/`)})`).join("\n")}

## Over
- [Over Lampenwijzer en hoe we werken](${u("/over/")})
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
