# Lampenwijzer.nl

Zakelijk kennis- en adviesplatform over verlichting. Een initiatief van Lampgoedkoop Pro.

Gebouwd met Next.js (App Router, volledig statisch), gehost op Vercel.

## Lokaal draaien

```bash
npm install
npm run dev
```

## Een artikel toevoegen

Maak een Markdown-bestand in `content/artikelen/`. De bestandsnaam wordt de URL.

```md
---
title: "Titel van het artikel"
description: "Eén of twee zinnen voor de lijst en de zoekresultaten."
date: "2026-12-14"
cluster: "overstappen-op-led"
---

Tekst in Markdown. Tabellen, lijsten en > citaten worden opgemaakt.
```

Clusters (zie `lib/site.ts`): `overstappen-op-led`, `toepassingen`, `kennisbank`, `vergelijken`, `energie-besparen`.

Push naar `main` en Vercel publiceert automatisch.

## Instellingen

| Variabele | Doel |
|---|---|
| `NEXT_PUBLIC_PRO_URL` | Link naar de zakelijke webshop van Lampgoedkoop Pro (offerte- en productknoppen) |

## Bezoekcijfers

Op `/mmanager/` staat, achter een wachtwoord, per pagina het aantal bezoeken, de scrolldiepte en waar op geklikt wordt. Wachtwoord wijzigen kan onderaan die pagina. Vergeten? Zet een nieuw wachtwoord in Supabase (project Lampenwijzer) met de regel bovenaan `supabase/migrations/0005_statistieken_inlog.sql`. Het wachtwoord hoort nooit in deze openbare repository.

- De meting (`components/Meting.tsx`) gebruikt geen cookies en bewaart niets over de bezoeker: in de tabel `metingen` staan alleen totalen per dag. Houd dat zo, anders is er een cookiemelding nodig en klopt de privacyverklaring niet meer.
- Staat er ingevulde tekst op een knop, geef die dan `data-meting="Vaste naam"`, zodat de invoer niet in de cijfers komt.
- Alleen de live site telt mee; lokaal zonder Supabase-gegevens en op Vercel-previews wordt niets opgeslagen.

## Aanmelden bij Bing (IndexNow)

Na elke push naar `main` wacht de GitHub Action `IndexNow` tot de nieuwe versie live staat en meldt dan alleen de nieuwe, gewijzigde en verdwenen pagina's aan. Google doet niet mee aan IndexNow. Vooraf bekijken wat er aangemeld zou worden:

```bash
node scripts/indexnow.mjs --dry-run
```

De sleutel staat in `public/<sleutel>.txt` en in `scripts/indexnow.mjs`. Hij is openbaar; wijzig ze altijd samen.

## Huisstijl

Zie `/huisstijl` op de site. Logobestanden staan in `public/brand/`. Kleuren en typografie staan als tokens bovenaan `app/globals.css`.

| Kleur | Hex | Gebruik |
|---|---|---|
| Nachtblauw | `#0E2330` | Tekst, de L van het logo, donkere vlakken |
| Papier | `#F6F3EC` | Achtergrond |
| Merkoranje | `#ED9204` | Woordmerk, lichtbundel en accent |
| Amber donker | `#8A4F00` | Links en accenttekst op papier |

Lettertypen: Outfit Bold (woordmerk), Archivo (koppen) en Public Sans (tekst), alle drie via Google Fonts. Het originele logobeeld staat in `public/brand/lampenwijzer-logo-origineel.webp`.

## Producten verversen

Productgegevens (specificaties, prijzen, voorraad, afbeeldingen) komen uit de openbare GraphQL-API van gloeilampgoedkoop.nl en staan in `content/products.json`. Ververs ze met:

```bash
node scripts/sync-products.mjs
```

Commit en push daarna `content/products.json`. Productgroepen en hun categorieën staan bovenin het script; de redactionele duiding per groep in `lib/products.ts`. Een artikel toont producten via `products: ["led-tl-t8"]` in de frontmatter.
