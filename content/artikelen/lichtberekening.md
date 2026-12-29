---
title: "Lichtberekening: zo rekent u met de lumenmethode"
description: "Een lichtberekening met de lumenmethode: de formule, elke factor uitgelegd en een uitgewerkt rekenvoorbeeld om lux te berekenen voor een kantoor van 80 m²."
date: "2026-12-20"
updated: "2026-12-29"
image: "luxmeter"
cluster: "kennisbank"
products: []
---

Met de lumenmethode berekent u hoeveel armaturen een ruimte nodig heeft: aantal = gewenste lux × oppervlakte ÷ (lumen per armatuur × benuttingsfactor × onderhoudsfactor). Voor een kantoor van 10 × 8 meter met 500 lux en armaturen van 4.000 lumen komt u zo uit op 17 armaturen. Hieronder leest u hoe elke factor werkt.

## De formule van de lumenmethode

De lumenmethode is de standaardmanier om snel een lichtberekening te maken. De formule:

**N = E<sub>m</sub> × A ÷ (Φ × UF × MF)**

| Symbool | Betekenis | Eenheid |
|---|---|---|
| N | Aantal armaturen | stuks |
| E<sub>m</sub> | Gewenste gemiddelde verlichtingssterkte op het werkvlak | lux |
| A | Oppervlakte van de ruimte | m² |
| Φ | Lichtstroom per armatuur | lumen |
| UF | Benuttingsfactor: welk deel van het licht op het werkvlak aankomt | 0 tot 1 |
| MF | Onderhoudsfactor: correctie voor veroudering en vervuiling | 0 tot 1 |

Liever niet zelf rekenen? De rekenhulp [lux berekenen](/calculators/lux-berekenen/) vult de factoren voor u in.

Draait u de formule om, dan kunt u ook lux berekenen voor een bestaande installatie: **E<sub>m</sub> = N × Φ × UF × MF ÷ A**. Wat lumen en lux precies zijn, leest u in [het verschil tussen lumen en lux](/artikelen/lumen-en-lux/).

## Elke factor uitgelegd

### E<sub>m</sub>: hoeveel lux u nodig heeft

De gewenste verlichtingssterkte haalt u uit NEN-EN 12464-1:2021. Die norm geeft per ruimte of taak een gemiddelde waarde die er ook ná veroudering nog moet zijn. Voorbeelden: 500 lux voor kantoorwerk, 300 lux voor een werkplaats (algemeen), 150 lux voor een magazijn met opslag. Een overzicht per ruimte vindt u in [NEN-EN 12464-1 in begrijpelijke taal](/artikelen/nen-en-12464-1/).

### A: de oppervlakte

Lengte maal breedte van de ruimte. Bij een L-vormige ruimte rekent u de delen apart.

### Φ: de lichtstroom van het armatuur

Gebruik de lichtstroom van het complete armatuur, niet van de losse LED-chip. Bij LED staat die meestal op het datablad. Is de waarde geschat of onbekend, dan is uw uitkomst ook een schatting.

### UF: de benuttingsfactor

Niet al het licht komt op het werkvlak. Een deel valt op wanden en plafond en wordt daar deels geabsorbeerd. De benuttingsfactor hangt af van drie dingen:

1. **De vorm van de ruimte**, uitgedrukt in de ruimte-index k = L × B ÷ (h<sub>m</sub> × (L + B)). Hierin is h<sub>m</sub> de hoogte van het armatuur boven het werkvlak. Een brede, lage ruimte heeft een hoge k en benut het licht beter dan een smalle, hoge ruimte.
2. **De reflecties** van plafond, wanden en vloer. Onze [lichtplantool](/lichtplan/) rekent met 70/50/20 procent voor lichte ruimtes zoals kantoren en 50/30/20 procent voor industriële ruimtes.
3. **De lichtverdeling van het armatuur.** Een breedstralend paneel geeft meer licht op de wanden dan een highbay met een smalle bundel.

De fabrikant of een rekenprogramma geeft de UF in een tabel per ruimte-index. De tool gebruikt typerende tabelwaarden: bij een lichte ruimte en een breedstralend armatuur loopt de UF van 0,45 (k = 0,6) tot 0,88 (k = 5).

### MF: de onderhoudsfactor

Armaturen geven na jaren minder licht en worden vuil. De norm vraagt dat de luxwaarde ook dan nog gehaald wordt. Daarom ontwerpt u een nieuwe installatie met extra licht. De lichtplantool rekent met een onderhoudsfactor van **0,8** in schone ruimtes en **0,7** in vuile omgevingen zoals werkplaatsen, productiehallen en parkeergarages.

<figure class="prose-figure"><img src="/images/lichtplan-tekentafel.webp" alt="Plattegrond met ingetekende armaturen, een luxmeter en een lichtberekening op een laptop" width="1600" height="1067" loading="lazy" decoding="async"><figcaption>Een lichtberekening begint met de maten van de ruimte en de normwaarde.</figcaption></figure>

## Rekenvoorbeeld: kantoor van 10 × 8 meter, 500 lux

Uitgangspunten:

- Ruimte 10 × 8 meter, A = 80 m².
- Plafond op 2,7 meter, werkvlak (bureau) op 0,75 meter.
- Lichte wanden en plafond (reflecties 70/50/20).
- E<sub>m</sub> = 500 lux volgens NEN-EN 12464-1 voor bureauwerk.
- LED-panelen met een lichtstroom van 4.000 lumen per stuk en een brede lichtverdeling.

**Stap 1: nuttige hoogte.** h<sub>m</sub> = 2,7 − 0,75 = 1,95 meter.

**Stap 2: ruimte-index.** k = (10 × 8) ÷ (1,95 × (10 + 8)) = 80 ÷ 35,1 = 2,28.

**Stap 3: benuttingsfactor.** In de tabel ligt k = 2,28 tussen k = 2 (UF 0,75) en k = 2,5 (UF 0,79). Lineair geïnterpoleerd: 0,75 + 0,56 × 0,04 = 0,77.

**Stap 4: onderhoudsfactor.** Schoon kantoor: MF = 0,8.

**Stap 5: aantal armaturen.**
N = 500 × 80 ÷ (4.000 × 0,77 × 0,8) = 40.000 ÷ 2.464 = 16,2. Afgerond naar boven: **17 armaturen**.

**Stap 6: controleren en een raster kiezen.** Zeventien past niet in een regelmatig patroon. Kies een raster in de buurt en reken terug wat dat oplevert:

| Raster | Aantal | Gemiddeld (onderhouden) | Haalt 500 lux? |
|---|---|---|---|
| 4 × 4 | 16 | 493 lux | Net niet |
| 6 × 3 | 18 | 554 lux | Ja |
| 5 × 4 | 20 | 616 lux | Ja, met reserve |

Bij 5 × 4 staan de armaturen 2 meter uit elkaar. Dat is ruim binnen de vuistregel die de tool aanhoudt voor breedstralende armaturen: maximaal 1,5 × h<sub>m</sub>, hier 2,9 meter. Zo voorkomt u donkere banen tussen de lichtpunten.

**Wat als de ruimte donkerder is?** Met industriële reflecties (50/30/20) daalt de UF bij dezelfde k naar 0,69. Dan heeft u 500 × 80 ÷ (4.000 × 0,69 × 0,8) = 18,1, dus 19 armaturen nodig. Donkere wanden kosten in dit voorbeeld twee armaturen extra.

Ter vergelijking: de snelle vuistregel uit ons artikel over lumen en lux rekent met een totale correctie van 0,5. Hier is UF × MF = 0,62. In een lichte, ruime kamer komt u dus met minder armaturen toe dan de vuistregel suggereert. In een smalle, hoge of vuile ruimte valt het juist slechter uit.

## Vuistregel: hoeveel lumen per m²?

Voor een eerste schatting hoeft u de ruimte-index niet uit te rekenen. Deze tabel geeft de benodigde lumen per m² bij een middelgrote ruimte (k = 2) en breedstralende armaturen:

| Gewenst | Schone, lichte ruimte (UF 0,75, MF 0,8) | Industriële ruimte, schoon (UF 0,67, MF 0,8) | Industriële ruimte, vuil (UF 0,67, MF 0,7) |
|---|---|---|---|
| 100 lux | 170 lm/m² | 190 lm/m² | 215 lm/m² |
| 150 lux | 250 lm/m² | 280 lm/m² | 320 lm/m² |
| 200 lux | 335 lm/m² | 375 lm/m² | 425 lm/m² |
| 300 lux | 500 lm/m² | 560 lm/m² | 640 lm/m² |
| 500 lux | 835 lm/m² | 935 lm/m² | 1.065 lm/m² |

Vermenigvuldig met de oppervlakte en deel door de lumen per armatuur. Een kleine of hoge ruimte heeft al snel een derde meer nodig.

## Tweede rekenvoorbeeld: werkplaats van 10 × 8 meter, 300 lux

1. **Nuttige hoogte:** plafond op 4 meter, werkbank op 0,85 meter: 3,15 meter.
2. **Ruimte-index:** 80 ÷ (3,15 × 18) = 80 ÷ 56,7 = 1,41.
3. **Benuttingsfactor:** industriële reflecties, brede bundel, tussen 0,57 (k = 1,25) en 0,61 (k = 1,5): 0,60.
4. **Onderhoudsfactor:** 0,7, want een werkplaats is stoffig.
5. **Lichtstroom:** 300 × 80 ÷ (0,60 × 0,7) = 24.000 ÷ 0,42 ≈ 57.100 lumen.
6. **Aantal:** met armaturen van 2.880 lumen: 57.100 ÷ 2.880 = 19,8, dus **20 armaturen**.

De lichtplantool komt voor dezelfde werkplaats ook op 20 armaturen uit, met 300 lux en een gelijkmatigheid van 0,65. Per m² is dat ruim 700 lumen: meer dan de vuistregel, omdat deze ruimte een lagere ruimte-index heeft.

## Lichtberekening controleren met een luxmeter

Een berekening is een voorspelling. Meten laat zien of die klopt.

1. Meet als het donker is of sluit daglicht af, en laat de verlichting eerst een kwartier branden.
2. Verdeel de ruimte in een raster van gelijke vakken en meet in het midden van elk vak, op werkhoogte.
3. Tel de waarden op en deel door het aantal metingen: dat is het gemiddelde.
4. Deel de laagste waarde door het gemiddelde: dat is de gelijkmatigheid.

Een nieuwe installatie hoort boven de normwaarde uit te komen. Bij een onderhoudsfactor van 0,8 meet u voor 500 lux bij oplevering ongeveer 625 lux.

## Grenzen van de lumenmethode

De lumenmethode geeft een **gemiddelde** over de hele ruimte. Een aantal dingen ziet u er niet mee:

- **Gelijkmatigheid (U<sub>0</sub>).** De norm vraagt dat de laagste waarde niet te ver onder het gemiddelde ligt, bijvoorbeeld U<sub>0</sub> ≥ 0,60 in een kantoor. Een gemiddelde van 600 lux zegt niets over een donkere hoek. Daarvoor is een puntberekening nodig.
- **Verblinding (UGR).** Het aantal armaturen zegt niets over verblinding. Voor bureauwerk vraagt de norm UGR ≤ 19. Dat hangt af van de afscherming van het armatuur en de opstelling. Zie [UGR-waarde uitgelegd](/artikelen/ugr-waarde/).
- **Obstakels.** Kasten, stellingen, machines en tussenwanden houden licht tegen. De lumenmethode gaat uit van een lege, rechthoekige ruimte.
- **Werkplekken.** De norm onderscheidt het taakgebied (de werkplek zelf) van de omgeving. Een gemiddelde over de ruimte garandeert niet dat elke werkbank of elk bureau genoeg licht krijgt.

## Hoe de lichtplantool rekent

De [lichtplantool](/lichtplan/) gebruikt de lumenmethode als basis, met precies de factoren hierboven: normwaarden uit NEN-EN 12464-1:2021, de ruimte-index, typerende UF-tabellen voor lichte en industriële ruimtes en een onderhoudsfactor van 0,8 of 0,7. Daarna doet de tool meer dan de formule alleen:

1. De armaturen komen in een regelmatig raster, met een maximale onderlinge afstand.
2. Een puntberekening van het directe licht controleert de gelijkmatigheid op een rekenraster, met een rand van 0,5 meter langs de wanden.
3. Ingetekende werkplekken krijgen een eigen controle tegen de taakwaarde.
4. Ingetekende wanden en kasten tellen mee: licht dat erdoor wordt tegengehouden, gaat van het resultaat af.

Haalt het raster de eisen niet, dan voegt de tool armaturen toe. Het resultaat is een indicatief plan. U kunt het direct zelf proberen voor een [kantoor](/lichtplan/kantoor/) of een andere ruimte.

## Wanneer heeft u DIALux nodig?

Voor een begroting, een besparingsberekening of een eenvoudige rechthoekige ruimte is de lumenmethode met een puntcontrole voldoende. Een volledige berekening in DIALux of Relux, met de fotometrische bestanden van de fabrikant en een 3D-model, is nodig bij:

- aanbestedingen of opdrachtgevers die een getoetst rapport eisen;
- een UGR-berekening per kijkpositie;
- complexe ruimtes met hoge stellingen, kolommen of schuine plafonds;
- daglichtberekeningen en buitenverlichting.

Meer hierover in [DIALux of een online lichtplan?](/artikelen/dialux-of-online-lichtplan/).

## Veelgestelde vragen

### Hoe maak ik een lichtberekening voor een werkplaats?

Zoek de normwaarde op (300 lux), bepaal oppervlakte en hoogte, en deel lux × oppervlakte door de benuttingsfactor en een onderhoudsfactor van 0,7. Voor 10 × 8 meter komt u op ongeveer 57.000 lumen.

### Hoeveel lumen per m² heb ik nodig?

Voor 500 lux op kantoor ongeveer 835 lumen per m², voor 300 lux in een werkplaats 640 lumen of meer. In kleine en hoge ruimtes is het hoger.

### Hoe bereken ik hoeveel lux ik heb?

Vermenigvuldig het aantal armaturen met de lumen per armatuur, de benuttingsfactor en de onderhoudsfactor, en deel door de oppervlakte. Twintig armaturen van 4.000 lumen in 80 m², met UF 0,77 en MF 0,8, geven gemiddeld 616 lux. Wilt u het werkelijke niveau weten, meet dan met een luxmeter op het werkvlak.

### Welke onderhoudsfactor moet ik gebruiken?

Dat hangt af van de omgeving en het onderhoud. De lichtplantool rekent met 0,8 in schone ruimtes zoals kantoren en 0,7 in vuile ruimtes zoals werkplaatsen en parkeergarages. Bij een definitief ontwerp bepaalt de lichtontwerper de waarde op basis van het armatuur en het onderhoudsschema.

### Is de lumenmethode nauwkeurig genoeg?

Voor het aantal armaturen in een rechthoekige ruimte zonder grote obstakels wel. Voor gelijkmatigheid, verblinding en ruimtes met stellingen of machines heeft u aanvullend een puntberekening nodig.

### Waarom kom ik op meer armaturen uit dan de formule zegt?

Omdat u naar boven afrondt en een regelmatig raster kiest. Ook kan de maximale onderlinge afstand of de gelijkmatigheidseis meer lichtpunten vragen dan het gemiddelde alleen.

## Laat het rekenwerk doen

Wilt u niet zelf interpoleren in tabellen? Teken uw ruimte in de [gratis lichtplantool](/lichtplan/). U ziet direct het aantal armaturen, het gemiddelde lichtniveau, de gelijkmatigheid en het verbruik.
