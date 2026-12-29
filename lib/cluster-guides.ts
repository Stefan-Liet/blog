/** Verdiepende tekst op de onderwerppagina's: een keuzetabel, uitleg en vragen, boven op de lijst met artikelen. */
export type Guide = {
  tables: { title: string; intro: string; head: string[]; /** Eerste cel met link als [tekst, href]. */ rows: (string | [string, string])[][]; note?: string }[];
  faq: { q: string; a: string }[];
};

export const CLUSTER_GUIDES: Record<string, Guide> = {
  "overstappen-op-led": {
    tables: [
      {
        title: "Welke LED-lamp vervangt uw oude lamp?",
        intro: "Zoek op wat er nu hangt. De tabel wijst u naar de gids die daarbij hoort.",
        head: ["Wat er nu hangt", "LED-vervanger", "Aanpassing nodig?", "Lees verder"],
        rows: [
          ["TL-buis T8, 26 mm dik", "LED-buis T8", "Met starter: alleen de starter wisselen. Zonder starter: HF-buis of ombouwen", ["TL vervangen door LED", "/artikelen/tl-vervangen-door-led/"]],
          ["TL-buis T5, 16 mm dik", "LED-buis T5", "HF-buis als het apparaat geschikt is, anders ombouwen", ["T5 of T8", "/artikelen/t5-of-t8-led-tl/"]],
          ["PL-lamp met pinnen", "LED PL-C, PL-S of PL-L", "Hangt af van het aantal pinnen en het voorschakelapparaat", ["PL-lamp vervangen door LED", "/artikelen/pl-lamp-vervangen-door-led/"]],
          ["Halogeenspot GU10", "LED-spot GU10", "Meestal niet; controleer de dimmer", ["Halogeen vervangen door LED", "/artikelen/halogeen-vervangen-door-led/"]],
          ["Spaarlamp of gloeilamp E27 of E14", "LED-lamp met dezelfde fitting", "Nee", ["Lampfittingen", "/kennisbank/lampfittingen/"]],
          ["Gasontladingslamp in een hal (HPI, SON)", "LED high bay", "Ja, een nieuw armatuur", ["LED high bay", "/artikelen/led-high-bay/"]],
          ["Verouderd of beschadigd armatuur", "Nieuw LED-armatuur", "Ja, door een installateur", ["LED-buis of nieuw armatuur", "/artikelen/led-buis-of-nieuw-armatuur/"]],
        ],
      },
      {
        title: "Overstappen op LED in vijf stappen",
        intro: "Deze volgorde voorkomt dat u lampen bestelt die niet passen.",
        head: ["Stap", "Wat u doet"],
        rows: [
          ["1. Tellen", "Noteer per ruimte het type lamp, het aantal, het wattage en de branduren"],
          ["2. Controleren", "Kijk naar fitting, starter, voorschakelapparaat en dimmer, en naar de staat van het armatuur"],
          ["3. Lumen vergelijken", "Kies op lichtopbrengst, niet op watt. Zo wordt een ruimte niet ongemerkt donkerder"],
          ["4. Proef", "Vervang eerst één ruimte en vraag de gebruikers wat ze ervan vinden"],
          ["5. Uitrollen", "Begin waar het licht het langst brandt: daar verdient LED zich het snelst terug"],
        ],
      },
    ],
    faq: [
      { q: "Kan ik elke lamp vervangen door LED?", a: "Bijna altijd, maar niet elke LED-lamp past direct. Bij TL- en PL-lampen bepaalt het voorschakelapparaat welke LED-uitvoering werkt. Bij halogeen op 12 volt kan de transformator een probleem geven." },
      { q: "Waar begin ik met overstappen op LED?", a: "Begin met de lampen die de meeste uren branden en het meeste stroom gebruiken. In bedrijven zijn dat vaak TL-buizen in werkruimtes en gangen, en gasontladingslampen in hallen." },
      { q: "Moet ik wachten tot mijn TL-buizen kapot zijn?", a: "Dat hoeft niet. T5- en T8-buizen mogen sinds 24 augustus 2023 niet meer op de Europese markt worden gebracht, dus vervangende buizen worden schaarser. Bij veel branduren is eerder overstappen meestal ook goedkoper." },
    ],
  },
  "energie-besparen": {
    tables: [
      {
        title: "Wat verbruikt verlichting per jaar?",
        intro: "Per lamp of armatuur, bij 2.500 branduren per jaar en € 0,25 per kWh. Bij TL is het voorschakelapparaat meegerekend.",
        head: ["Oude verlichting", "Verbruik", "LED-vervanger", "Verbruik", "Besparing"],
        rows: [
          ["TL-buis 36 W (45 W met apparaat)", "113 kWh, € 28", "LED-buis 18 W", "45 kWh, € 11", "€ 17"],
          ["TL-buis 58 W (70 W met apparaat)", "174 kWh, € 44", "LED-buis 22 W", "55 kWh, € 14", "€ 30"],
          ["TL-armatuur 4 × 18 W (90 W)", "225 kWh, € 56", "LED-paneel 36 W", "90 kWh, € 23", "€ 34"],
          ["Halogeenspot 50 W", "125 kWh, € 31", "LED-spot 5 W", "13 kWh, € 3", "€ 28"],
        ],
        note: "Bedragen zijn afgerond. Reken uw eigen aantallen, branduren en stroomprijs na met de LED-besparingscalculator.",
      },
      {
        title: "Vijf manieren om op verlichting te besparen",
        intro: "Van eenvoudig naar ingrijpend. De eerste twee kunt u vandaag doen.",
        head: ["Maatregel", "Wat het oplevert", "Lees verder"],
        rows: [
          ["Licht uit buiten werktijd", "Elk uur minder branden scheelt direct. Een regeling hiervoor is een erkende maatregel (GF1)", ["Lichtregeling", "/kennisbank/lichtregeling/"]],
          ["Te felle ruimtes dimmen", "Een gang heeft genoeg aan 100 lux, een kantoor heeft 500 lux nodig", ["Lux per ruimte", "/kennisbank/lux/"]],
          ["Lampen vervangen door LED", "Meestal meer dan de helft minder verbruik", ["TL vervangen door LED", "/artikelen/tl-vervangen-door-led/"]],
          ["Sensoren plaatsen", "Vooral winst in gangen, toiletten, magazijnen en parkeergarages", ["Verlichting met bewegingssensor", "/artikelen/verlichting-met-bewegingssensor/"]],
          ["Nieuwe armaturen met lichtplan", "Vaak minder armaturen, en daglichtregeling wordt mogelijk", ["LED-buis of nieuw armatuur", "/artikelen/led-buis-of-nieuw-armatuur/"]],
        ],
      },
    ],
    faq: [
      { q: "Hoeveel energie bespaar ik met LED-verlichting?", a: "Ten opzichte van TL-buizen ongeveer 50 tot 70 procent, ten opzichte van halogeen tot ongeveer 90 procent. Hoeveel dat in euro's is, hangt af van het aantal lampen, de branduren en uw stroomprijs." },
      { q: "Hoe bereken ik het verbruik van mijn verlichting?", a: "Vermenigvuldig het vermogen in watt met het aantal lampen en de branduren, en deel door 1.000. Twintig armaturen van 90 W die 2.500 uur branden, verbruiken 4.500 kWh per jaar." },
      { q: "Is het zuiniger om LED-verlichting aan te laten?", a: "Nee. Inschakelen kost bij LED vrijwel geen extra stroom. Zet het licht dus uit zodra een ruimte leeg is, of laat een sensor dat doen." },
    ],
  },
};
