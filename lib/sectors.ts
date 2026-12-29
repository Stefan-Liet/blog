import { calculate } from "@/lib/lichtplan/calc";
import type { Room } from "@/lib/lichtplan/types";
// Sectorpagina's onder /lichtplan/<sector>/: per type bedrijfsruimte de normeisen, het advies en
// een voor die ruimte ingestelde lichtplantool. Normwaarden komen uit lib/lichtplan/norms.ts
// (NEN-EN 12464-1:2021), zodat tekst en rekenmodule nooit uit elkaar lopen.
import type { ToolPreset } from "@/components/lichtplan/Tool";
import type { PhotoKey } from "@/lib/images";

export type Sector = {
  slug: string;
  /** Titel voor zoekmachines (zonder merknaam; die zet de layout erachter). */
  title: string;
  description: string;
  h1: string;
  intro: string;
  photo?: PhotoKey;
  /** Ruimtesoorten uit norms.ts die in de normtabel komen. */
  normKeys: string[];
  /** Eigen normtabel, voor toepassingen die niet (alleen) uit norms.ts komen. */
  norms?: { title?: string; intro: string; head: string[]; rows: string[][]; note?: string; sources?: [string, string][] };
  /** Ingestelde lichtplan-tool. Zonder preset: aanvraag op maat (buiten, sport, stal). */
  preset?: ToolPreset;
  custom?: { label: string; steps: string[]; fields: { name: string; label: string; placeholder?: string }[] };
  /** Voorbeeldruimte die de server doorrekent met de echte rekenmodule. */
  example?: { w: number; d: number; text: string };
  advice: [string, string][];
  /** Extra tabellen, zoals armatuurkeuze en richtaantallen. */
  tables?: { title: string; intro: string; head: string[]; rows: string[][]; note?: string }[];
  pitfalls: string[];
  faq: [string, string][];
  related: { href: string; label: string }[];
};

export const SECTORS: Sector[] = [
  {
    slug: "kantoor",
    title: "Kantoorverlichting: lichtplan volgens de norm (500 lux, UGR 19)",
    description:
      "Lichtplan voor uw kantoor: 500 lux op het bureau, UGR 19 tegen verblinding en Ra 80. Reken gratis uit hoeveel LED-panelen u nodig heeft, met verbruik en terugverdientijd.",
    h1: "Lichtplan en verlichting voor kantoren",
    intro:
      "Goede kantoorverlichting geeft genoeg licht op het bureau, verblindt niet op het beeldscherm en verbruikt weinig stroom. De norm is duidelijk; de vraag is hoeveel armaturen uw ruimte nodig heeft en waar ze komen. Dat rekent u hieronder in een paar minuten uit.",
    photo: "kantoor",
    normKeys: ["kantoor", "vergaderruimte", "receptie", "kantine", "gang", "sanitair"],
    preset: {
      label: "Kantoorruimte",
      room: { type: "kantoor", ceilingHeight: 2.7, ceilingType: "systeemplafond" },
      width: 12,
      depth: 8,
      kelvin: 4000,
      current: "tl-t8",
    },
    example: { w: 12, d: 8, text: "Een kantoortuin van 12 × 8 meter met een systeemplafond op 2,7 meter, die nu verlicht wordt met oudere TL-armaturen." },
    tables: [
      {
        title: "Lichtplan voor een kantoor in vijf stappen",
        intro: "Zo komt u van een lege plattegrond naar een verlichtingsplan dat klopt met de norm.",
        head: ["Stap", "Wat u doet", "Waar u op let"],
        rows: [
          ["1. Plattegrond", "Teken de ruimtes of upload een tekening", "Noteer ook de plafondhoogte en het soort plafond"],
          ["2. Bureaus", "Teken de werkplekken in", "Zet beeldschermen haaks op het raam"],
          ["3. Norm per ruimte", "500 lux bij bureaus, 100 lux op de gang", "Gangen en toiletten hoeven niet zo licht als het kantoor"],
          ["4. Armaturen", "Kies het type en verdeel ze in een raster", "UGR maximaal 19 bij beeldschermen"],
          ["5. Regeling", "Verdeel de ruimte in schakelgroepen", "Een aparte groep langs het raam, sensoren op gang en toilet"],
        ],
      },
      {
        title: "Verlichting per plek in het kantoor",
        intro: "Een kantoorpand heeft meer dan alleen bureaus. Per plek de norm, met ons advies voor lichtkleur en regeling.",
        head: ["Plek", "Norm", "Lichtkleur", "Regeling"],
        rows: [
          ["Werkplekken", "500 lux, UGR 19", "4000 K", "Daglichtregeling bij het raam"],
          ["Vergaderruimte", "500 lux, UGR 19", "3000 tot 4000 K", "Dimbaar, met aanwezigheidssensor"],
          ["Receptie", "300 lux, UGR 22", "3000 tot 4000 K", "Tijdschakeling"],
          ["Kantine", "200 lux, UGR 22", "3000 K", "Aanwezigheidssensor"],
          ["Gang", "100 lux, UGR 28", "4000 K", "Aanwezigheidssensor"],
          ["Toilet", "200 lux, UGR 25", "4000 K", "Aanwezigheidssensor"],
        ],
      },
      {
        title: "Welk armatuur past in uw kantoor?",
        intro: "Het plafond bepaalt de keuze. Voor alle werkplekken met een beeldscherm geldt UGR maximaal 19.",
        head: ["Armatuur", "Past bij", "Let op"],
        rows: [
          ["LED-paneel 60 × 60", "Systeemplafond met raster van 600 mm", "Kies UGR onder 19; meet eerst de tegel"],
          ["LED-paneel 30 × 120", "Smalle kantoren, of als opbouw op een vast plafond", "Leg het evenwijdig aan de kijkrichting"],
          ["Downlight", "Dicht plafond, gang, ontvangst en vergaderruimte", "U heeft er meer nodig dan panelen"],
          ["Lichtlijn", "Kantoortuin met lange rijen bureaus, open plafond", "Vraag de UGR-tabel op"],
        ],
      },
      {
        title: "Hoeveel LED-panelen heeft een kantoor nodig?",
        intro: "Berekend met de lichtplantool: 500 lux, systeemplafond op 2,7 meter, lichte wanden en 2.500 branduren per jaar.",
        head: ["Kantoor", "Panelen", "Resultaat", "Verbruik per jaar"],
        rows: [
          ["5 × 4 m (20 m²)", "6 panelen 60 × 60 van 36 W", "599 lux", "540 kWh"],
          ["6 × 5 m (30 m²)", "9 panelen 60 × 60 van 36 W", "647 lux", "810 kWh"],
          ["10 × 6 m (60 m²)", "12 panelen 30 × 120 van 40 W", "522 lux", "1.200 kWh"],
          ["12 × 8 m (96 m²)", "20 panelen 60 × 60 van 36 W", "525 lux", "1.800 kWh"],
          ["20 × 12 m (240 m²)", "45 panelen 60 × 60 van 36 W", "512 lux", "4.050 kWh"],
        ],
        note: "Gerekend met panelen van 4.000 lumen (60 × 60) en 4.400 lumen (30 × 120). In kleine ruimtes komt u hoger uit dan 500 lux, omdat het raster op hele panelen moet uitkomen.",
      },
    ],
    advice: [
      ["LED-panelen 60 × 60 met UGR<19", "In een systeemplafond is een inlegpaneel de eenvoudigste keuze. Kies een paneel met een opaal of microprismatisch afdekscherm en een opgegeven UGR onder 19: dat voorkomt reflecties op beeldschermen."],
      ["4000 K neutraal wit", "Neutraal wit houdt mensen alert zonder kil te ogen. In vergaderruimtes en de kantine kan 3000 K, maar houd één lichtkleur per ruimte aan."],
      ["Kleurweergave Ra 80 of hoger", "Ra 80 is het minimum voor kantoren. Voor ruimtes waar kleur telt, zoals ontwerp of drukwerk, kiest u Ra 90."],
      ["Aanwezigheid en daglicht regelen", "Een aanwezigheidssensor in vergaderruimtes, toiletten en gangen, en daglichtregeling langs de gevel, zorgen dat het licht alleen brandt of vol brandt als het nodig is. Hoeveel dat extra scheelt, hangt af van hoe vaak een ruimte leeg is: een vergaderruimte die de halve dag leeg staat, verbruikt dan ook ongeveer de helft minder."],
    ],
    pitfalls: [
      "Panelen zonder UGR-opgave: goedkoop, maar vaak verblindend bij beeldschermwerk.",
      "Alleen naar lumen per paneel kijken en het aantal schatten: rond het raster af op uw ruimte, anders ontstaan donkere randen bij de bureaus.",
      "Gangen en toiletten zonder sensor: daar brandt het licht het langst voor niemand.",
    ],
    faq: [
      ["Wat staat er in een lichtplan voor een kantoor?", "Een plattegrond met de plaats van elk armatuur, het aantal lux op de bureaus, de gelijkmatigheid, het vermogen en het verbruik per jaar. Bij ons hoort er ook een productlijst met indicatieve offerte bij."],
      ["Welke lichtkleur is het best voor een kantoor?", "4000 K, neutraal wit, is de gangbare keuze voor bureauwerk. In een kantine of ontvangstruimte past 3000 K. Houd per ruimte één lichtkleur aan."],
      ["Hoeveel lux is nodig op een kantoor?", "Voor lezen, schrijven en beeldschermwerk vraagt NEN-EN 12464-1 gemiddeld 500 lux op het werkvlak, met een gelijkmatigheid (U0) van minimaal 0,6. Vergaderruimtes ook 500 lux, een receptie 300 lux, een kantine 200 lux en gangen 100 lux."],
      ["Wat betekent UGR 19?", "UGR is de maat voor verblinding door armaturen. Voor kantoorwerk geldt maximaal 19. Fabrikanten geven de UGR-waarde van een armatuur op; zonder die opgave weet u niet of het paneel geschikt is voor beeldschermwerk."],
      ["Hoeveel LED-panelen heb ik nodig per m²?", "Als vuistregel ongeveer één paneel van 3.600 lumen per 4 tot 5 m² bij 500 lux en een plafond van 2,7 meter. Het precieze aantal hangt af van de vorm van de ruimte, de plafondhoogte en het paneel; de tool hierboven rekent het voor uw ruimte uit."],
      ["Is LED in een kantoor verplicht?", "Niet als zodanig. Maar verbruikt uw locatie 50.000 kWh of 25.000 m³ aardgasequivalent per jaar of meer, dan valt u onder de energiebesparingsplicht. U moet dan maatregelen nemen die zich binnen vijf jaar terugverdienen. TL-buizen vervangen door LED staat op de erkende maatregelenlijst (bij meer dan 1.600 branduren per jaar). Daarnaast telt verlichting mee in het energielabel, en kantoren moeten minimaal label C hebben."],
    ],
    related: [
      { href: "/artikelen/ugr-waarde/", label: "UGR-waarde: verblinding uitgelegd" },
      { href: "/artikelen/nen-en-12464-1/", label: "NEN-EN 12464-1 in begrijpelijke taal" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
    ],
  },
  {
    slug: "magazijn",
    title: "Magazijnverlichting: lichtplan voor opslag en orderpicking",
    description:
      "Lichtplan voor uw magazijn: 150 lux in gangpaden, 300 lux bij orderpicking. Bereken gratis hoeveel LED-highbays u nodig heeft, inclusief verbruik en terugverdientijd.",
    h1: "Lichtplan en verlichting voor magazijnen",
    intro:
      "In een magazijn draait de verlichting vaak twee ploegen of langer. Dat maakt het verschil tussen een goed en een matig lichtplan direct zichtbaar op de energierekening. En wie tussen stellingen picken moet, wil geen donkere vakken onderin.",
    photo: "magazijn",
    normKeys: ["opslag", "orderpick", "technisch", "gang"],
    preset: {
      label: "Magazijnhal",
      room: { type: "orderpick", ceilingHeight: 8, ceilingType: "open" },
      width: 40,
      depth: 25,
      kelvin: 5000,
      current: "hpi",
    },
    example: { w: 40, d: 25, text: "Een magazijnhal van 40 × 25 meter met een open dakconstructie op 8 meter, met orderpicking, die nu verlicht wordt met HPI-armaturen." },
    advice: [
      ["Highbays boven open vloer, lichtlijnen boven gangpaden", "Op open vloer werkt een ronde highbay met brede bundel het best. Tussen hoge stellingen kiest u een lichtlijn of highbay met smalle, langwerpige bundel die het licht tot onder in de stelling brengt."],
      ["Let op de verticale verlichting", "Bij orderpicking moet het etiket op het onderste vak leesbaar zijn. De norm rekent op de vloer; in de praktijk telt ook het licht op de stellingkant."],
      ["5000 K en Ra 80 bij picken", "Koel wit licht helpt bij lezen en kleurcodes. Voor pure bulkopslag volstaat Ra 60, waar gepickt wordt kiest u Ra 80."],
      ["Sensoren per gangpad", "Een highbay met aanwezigheidssensor die terugdimt naar 10 tot 20 procent in een leeg gangpad brandt in een gangpad waar zelden iemand loopt het grootste deel van de tijd gedimd. Dat is in de erkende maatregelenlijst ook een eigen maatregel (GF1)."],
    ],
    pitfalls: [
      "Te weinig armaturen met veel lumen: genoeg lux gemiddeld, maar harde schaduwen tussen de stellingen.",
      "Armaturen recht boven de stellingen in plaats van boven het gangpad.",
      "Vergeten dat stof en heftruckverkeer om een hogere IP- en IK-klasse vragen.",
    ],
    faq: [
      ["Hoeveel lux is nodig in een magazijn?", "NEN-EN 12464-1 vraagt 100 lux voor opslagruimtes, 150 lux in bemande gangpaden tussen stellingen en 300 lux bij orderpicking en verzending. Laadperrons en expeditie 150 tot 300 lux."],
      ["Welke hoogte past bij een highbay?", "Highbays zijn bedoeld voor montagehoogtes vanaf ongeveer 5 meter. Lager dan dat kiest u een lichtlijn of waterdicht armatuur; daarboven bepaalt de bundelbreedte hoeveel u er nodig heeft."],
      ["Wat bespaart LED in een magazijn?", "Wie overstapt van HPI of SON naar LED-highbays, verbruikt voor dezelfde lichtstroom ongeveer 60 procent minder: HPI haalt als systeem rond de 50 lm/W, een actuele LED-highbay 130 lm/W of meer. Met sensoren in gangpaden wordt dat meer. De tool rekent het uit met uw stroomprijs."],
    ],
    related: [
      { href: "/lichtplan/bedrijfshal/", label: "Lichtplan voor een bedrijfshal" },
      { href: "/artikelen/lumen-per-watt/", label: "Lumen per watt: zo vergelijkt u armaturen" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
    ],
  },
  {
    slug: "bedrijfshal",
    title: "Bedrijfshal en productiehal verlichten: lichtplan met LED-highbays",
    description:
      "Lichtplan voor uw bedrijfshal of productiehal: 300 lux algemeen, 500 lux bij montage. Reken gratis uit hoeveel LED-highbays u nodig heeft en wat de overstap oplevert.",
    h1: "Lichtplan voor bedrijfshallen en productie",
    intro:
      "Een bedrijfshal is hoog, stoffig en vaak lang in gebruik. Het lichtplan bepaalt hoeveel highbays u ophangt, op welke hoogte en met welke bundel. Dat verschil loopt bij een grote hal snel op tot tientallen armaturen en duizenden euro's stroom per jaar.",
    photo: "bedrijfshal",
    normKeys: ["productiehal", "werkplaats", "fijnwerk", "opslag"],
    preset: {
      label: "Productiehal",
      room: { type: "productiehal", ceilingHeight: 9, ceilingType: "open", environment: "vochtig" },
      width: 50,
      depth: 30,
      kelvin: 5000,
      current: "hpi",
    },
    example: { w: 50, d: 30, text: "Een productiehal van 50 × 30 meter met een open dak op 9 meter, die nu verlicht wordt met HPI-armaturen." },
    advice: [
      ["Kies de bundel bij de hoogte", "Tot ongeveer 8 meter werkt een brede bundel (90° tot 120°); daarboven een smallere (60°) zodat het licht de vloer bereikt zonder verlies op de wanden."],
      ["IP65 en een goede koeling", "Stof, vocht en warmte onder het dak vragen om een gesloten armatuur. Een highbay met IP65 en een ruim koellichaam houdt zijn lichtstroom langer vast."],
      ["Lokaal extra licht bij precisiewerk", "Voor montage en controle vraagt de norm 500 tot 750 lux op de werkplek. Dat haalt u efficiënter met werkplekverlichting dan door de hele hal op dat niveau te brengen."],
      ["Denk aan noodverlichting", "Vluchtroutes en de uitgangen moeten bij stroomuitval verlicht blijven. Neem dat mee in hetzelfde plan, zodat de armaturen niet botsen met kraanbanen en sprinklers."],
    ],
    pitfalls: [
      "Een paar zeer krachtige highbays op grote afstand: genoeg lux gemiddeld, maar een slechte gelijkmatigheid.",
      "Geen rekening houden met kraanbanen, leidingen en lichtstraten in het dak.",
      "Armaturen zonder dimbare driver: daardoor vervalt later de mogelijkheid om sensoren toe te voegen.",
    ],
    faq: [
      ["Hoeveel lux heeft een productiehal nodig?", "Voor algemeen werk in een productiehal vraagt NEN-EN 12464-1 300 lux, met een gelijkmatigheid van 0,6 en Ra 80. Grof werk kan met 200 lux, fijn werk en montage vragen 500 tot 750 lux op de werkplek."],
      ["Hoeveel watt highbay heb ik nodig?", "Dat hangt af van de hoogte en het oppervlak. Als vuistregel zit u bij 300 lux en 8 tot 10 meter hoogte op ongeveer 4 tot 6 watt per m² met moderne LED-highbays. De tool rekent het exacte aantal uit."],
      ["Kan ik mijn oude HPI-armaturen ombouwen naar LED?", "Dat kan met een LED-retrofitlamp, maar u verliest dan veel van het rendement en de garantie op het armatuur. Bij een hal kiest u bijna altijd voor nieuwe LED-highbays."],
    ],
    related: [
      { href: "/lichtplan/magazijn/", label: "Lichtplan voor een magazijn" },
      { href: "/lichtplan/werkplaats/", label: "Lichtplan voor een werkplaats" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
    ],
  },
  {
    slug: "werkplaats",
    title: "Werkplaatsverlichting: lichtplan voor garage en werkplaats",
    description:
      "Lichtplan voor uw werkplaats of garage: 300 tot 500 lux, fijn werk 750 lux, IP65 en Ra 80. Reken gratis uit hoeveel LED-armaturen u nodig heeft.",
    h1: "Lichtplan voor werkplaatsen en garages",
    intro:
      "In een werkplaats moet u details zien, kleuren goed kunnen beoordelen en mag stof of vocht de verlichting niet stilleggen. Het lichtplan zorgt voor genoeg licht op de werkbank en geen schaduw onder de auto of machine.",
    photo: "werkplaats",
    normKeys: ["werkplaats", "fijnwerk", "technisch", "opslag"],
    preset: {
      label: "Werkplaats",
      room: { type: "werkplaats", ceilingHeight: 4.5, ceilingType: "beton", environment: "vochtig" },
      width: 15,
      depth: 10,
      kelvin: 5000,
      current: "tl-t8",
    },
    example: { w: 15, d: 10, text: "Een werkplaats van 15 × 10 meter met een betonplafond op 4,5 meter, die nu verlicht wordt met oudere TL-armaturen." },
    advice: [
      ["Waterdichte lichtlijnen of armaturen", "Een waterdicht armatuur (IP65) of een lichtlijn met gesloten kap is bestand tegen stof, olienevel en schoonmaak. Onder 5 meter is dat meestal beter dan een highbay."],
      ["Ra 80, of 90 bij spuitwerk", "Voor algemeen werk is Ra 80 genoeg. Wie lakt, spuit of kleuren beoordeelt, kiest Ra 90 of hoger en 5000 tot 6500 K."],
      ["Extra licht bij de werkbank", "Werkplekken waar gemeten, gemonteerd of gecontroleerd wordt, krijgen 500 tot 750 lux. Teken ze in de tool in, dan controleren we het licht daar apart."],
      ["Flikkervrij bij draaiende machines", "Goedkope drivers kunnen stroboscopisch flikkeren, waardoor een draaiende as stil lijkt te staan. Kies een armatuur met flikkervrije driver."],
    ],
    pitfalls: [
      "Een paar losse TL-armaturen boven de werkbank en verder niets: harde contrasten en vermoeide ogen.",
      "Armaturen zonder IP-klasse in een stoffige of vochtige ruimte.",
      "Te warm licht (3000 K) waardoor kleuren en details slecht te beoordelen zijn.",
    ],
    faq: [
      ["Hoeveel lux heeft een werkplaats nodig?", "NEN-EN 12464-1 vraagt 300 lux voor algemeen werk in een werkplaats en 500 lux op de werkplek. Bij fijn werk, montage en controle 500 tot 750 lux. Een autogarage: 300 lux algemeen, 500 lux bij reparatie."],
      ["Welke lichtkleur is het best voor een werkplaats?", "4000 K tot 5000 K. Koeler licht helpt bij detailwerk; bij spuitwerk en kleurbeoordeling 5000 tot 6500 K met Ra 90."],
      ["Lichtlijn of highbay?", "Tot ongeveer 5 meter hoogte een lichtlijn of waterdicht armatuur, daarboven een highbay. De tool kiest automatisch wat past bij uw plafondhoogte."],
    ],
    related: [
      { href: "/artikelen/werkplaatsverlichting/", label: "Werkplaatsverlichting: de complete gids" },
      { href: "/lichtplan/bedrijfshal/", label: "Lichtplan voor een bedrijfshal" },
      { href: "/artikelen/nen-en-12464-1/", label: "NEN-EN 12464-1 in begrijpelijke taal" },
    ],
  },
  {
    slug: "school",
    title: "Schoolverlichting: lichtplan voor klaslokalen en trainingsruimtes",
    description:
      "Lichtplan voor scholen en trainingsruimtes: 300 tot 500 lux, UGR 19, goede verticale verlichting op het bord. Reken gratis uit hoeveel LED-armaturen een lokaal nodig heeft.",
    h1: "Lichtplan voor scholen en trainingsruimtes",
    intro:
      "Leerlingen kijken afwisselend naar hun schrift, een scherm en het bord. Dat vraagt licht dat gelijkmatig is, niet verblindt en ook verticaal goed zit. Veel scholen hangen nog vol TL, waardoor de overstap naar LED zich snel terugverdient.",
    photo: "school",
    normKeys: ["klaslokaal", "vergaderruimte", "gang", "kantine", "sanitair"],
    preset: {
      label: "Klaslokaal",
      room: { type: "klaslokaal", ceilingHeight: 3, ceilingType: "systeemplafond" },
      width: 8,
      depth: 7,
      kelvin: 4000,
      current: "tl-t8",
    },
    example: { w: 8, d: 7, text: "Een klaslokaal van 8 × 7 meter met een systeemplafond op 3 meter, dat nu verlicht wordt met oudere TL-armaturen." },
    advice: [
      ["UGR<19 en geen spiegelingen op het digibord", "Kies panelen of lichtlijnen met een opgegeven UGR onder 19 en houd de armaturen weg van de schijnwerperpositie boven het digibord."],
      ["Aparte bordverlichting", "Een asymmetrisch armatuur boven het bord verlicht het verticale vlak gelijkmatig zonder de leerlingen te verblinden."],
      ["Daglichtregeling langs de ramen", "In lokalen met veel glas dimt de rij armaturen langs de gevel automatisch terug. Dat scheelt verbruik en houdt het lichtniveau constant."],
      ["4000 K, eventueel dynamisch", "Neutraal wit is de standaard. Sommige scholen kiezen tunable white dat 's ochtends koeler en 's middags warmer is; dat vraagt een duurder systeem."],
    ],
    pitfalls: [
      "Panelen zonder UGR-opgave in een lokaal met veel schermwerk.",
      "Het bord vergeten: horizontaal is het licht prima, maar op het bord valt te weinig.",
      "Geen aanwezigheidsdetectie in lokalen die een deel van de dag leeg staan.",
    ],
    faq: [
      ["Hoeveel lux is nodig in een klaslokaal?", "NEN-EN 12464-1 vraagt 300 lux in klaslokalen van basis- en voortgezet onderwijs, en 500 lux voor avondlessen, volwassenenonderwijs, practicum en ruimtes waar veel met beeldschermen wordt gewerkt. Onze tool rekent met 500 lux, zodat het lokaal voor elk gebruik voldoet."],
      ["Wat kost LED-verlichting voor een school?", "Dat hangt af van het aantal lokalen en het type armatuur. Reken één lokaal door in de tool hierboven; het resultaat geeft het aantal armaturen, het verbruik en de terugverdientijd."],
      ["Moet een school LED-verlichting nemen?", "Dat hangt af van het verbruik. Verbruikt de schoollocatie 50.000 kWh of 25.000 m³ aardgasequivalent per jaar of meer, dan geldt de energiebesparingsplicht. Maatregelen die zich binnen vijf jaar terugverdienen zijn dan verplicht. Bij TL-buizen die meer dan 1.600 uur per jaar branden is vervanging door LED een erkende maatregel."],
    ],
    related: [
      { href: "/artikelen/ugr-waarde/", label: "UGR-waarde: verblinding uitgelegd" },
      { href: "/lichtplan/kantoor/", label: "Lichtplan voor een kantoor" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
    ],
  },
  {
    slug: "winkel",
    title: "Winkelverlichting: lichtplan voor uw verkoopruimte",
    description:
      "Lichtplan voor uw winkel: 300 lux algemeen, 500 lux bij de kassa, Ra 80 of hoger. Bereken gratis de basisverlichting en zie wat de overstap naar LED oplevert.",
    h1: "Lichtplan voor winkels en showrooms",
    intro:
      "In een winkel verkoopt het licht mee. Een goed lichtplan begint met gelijkmatige basisverlichting en zet daarna producten in de spotlight. De basis rekent u hieronder uit; accentverlichting stemt u daarna af met onze specialist.",
    photo: "winkel",
    normKeys: ["winkel", "receptie", "opslag", "sanitair"],
    preset: {
      label: "Verkoopruimte",
      room: { type: "winkel", ceilingHeight: 3, ceilingType: "gips" },
      width: 15,
      depth: 10,
      kelvin: 3000,
      current: "halogeen",
    },
    example: { w: 15, d: 10, text: "Een winkel van 15 × 10 meter met een gipsplafond op 3 meter, die nu verlicht wordt met halogeenspots." },
    advice: [
      ["Eerst de basis, dan accenten", "Basisverlichting zorgt voor 300 lux door de hele winkel. Spots en railverlichting zetten daar bovenop de presentatie in de schijnwerpers, met drie tot vijf keer zoveel licht op het product."],
      ["Kleurweergave Ra 90 bij kleding en vers", "Hoe beter de kleurweergave, hoe natuurlijker het product. Voor mode, cosmetica en versproducten is Ra 90 de standaard."],
      ["Lichtkleur bij uw formule", "3000 K voelt warm en luxe, 4000 K fris en zakelijk. Houd de lichtkleur van basis- en accentverlichting gelijk."],
      ["Halogeen vervangen loont het snelst", "Halogeenspots verbruiken voor hetzelfde licht vijf tot tien keer zoveel als LED en geven veel warmte, wat de airco weer moet afvoeren."],
    ],
    pitfalls: [
      "Alleen spots en geen basisverlichting: een onrustig beeld met donkere gangpaden.",
      "Verschillende lichtkleuren door elkaar.",
      "Spots die recht in de ogen van klanten schijnen bij de kassa of paskamer.",
    ],
    faq: [
      ["Hoeveel lux is nodig in een winkel?", "NEN-EN 12464-1 vraagt 300 lux in kleine verkoopruimtes en 500 lux bij de kassa. Grote winkels en supermarkten werken vaak met 500 lux algemeen. Op uitgelichte producten komt daar accentverlichting bovenop."],
      ["Welke lichtkleur is het best voor een winkel?", "Dat hangt af van uw producten en formule. Mode en interieur kiezen vaak 3000 K, elektronica en doe-het-zelf 4000 K. Belangrijker dan de lichtkleur is een hoge kleurweergave."],
      ["Rekent de tool ook accentverlichting uit?", "Nee, de tool rekent de basisverlichting volgens de norm. De accentverlichting stemt onze specialist met u af bij de definitieve offerte."],
    ],
    related: [
      { href: "/artikelen/lumen-en-lux/", label: "Lumen en lux uitgelegd" },
      { href: "/artikelen/lumen-per-watt/", label: "Lumen per watt: zo vergelijkt u armaturen" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
    ],
  },
  {
    slug: "parkeergarage",
    title: "Parkeergarage verlichten: lichtplan met LED en sensoren",
    description:
      "Lichtplan voor uw parkeergarage of laaddock: 75 lux op rijbanen en parkeervakken, meer bij in- en uitritten. Reken gratis uit hoeveel waterdichte LED-armaturen u nodig heeft.",
    h1: "Lichtplan voor parkeergarages en laaddocks",
    intro:
      "In een parkeergarage brandt het licht dag en nacht, terwijl er meestal niemand is. Daarom levert juist hier de combinatie van LED en sensoren veel op. Het lichtplan zorgt dat rijbanen, vakken en voetgangersroutes overal veilig verlicht zijn.",
    photo: "parkeergarage",
    normKeys: ["parkeergarage", "gang", "technisch"],
    preset: {
      label: "Parkeerlaag",
      room: { type: "parkeergarage", ceilingHeight: 2.8, ceilingType: "beton", environment: "vochtig" },
      width: 40,
      depth: 30,
      kelvin: 4000,
      current: "tl-t8",
    },
    example: { w: 40, d: 30, text: "Een parkeerlaag van 40 × 30 meter met een betonplafond op 2,8 meter, die nu verlicht wordt met oudere TL-armaturen." },
    tables: [
      {
        title: "Hoeveel armaturen heeft een parkeergarage nodig?",
        intro: "Doorgerekend met de lichtplantool: betonplafond op 2,8 meter en enkele waterdichte LED-armaturen van 120 cm (18 W, 2.880 lumen).",
        head: ["Parkeerlaag", "Armaturen", "Resultaat", "Vermogen"],
        rows: [
          ["20 × 16 m (320 m²)", "20 stuks", "94 lux", "360 W"],
          ["40 × 30 m (1.200 m²)", "80 stuks", "109 lux", "1.440 W"],
          ["60 × 32 m (1.920 m²)", "120 stuks", "102 lux", "2.160 W"],
          ["80 × 32 m (2.560 m²)", "160 stuks", "102 lux", "2.880 W"],
        ],
        note: "De norm is 75 lux. U komt hoger uit omdat het plafond laag is: de armaturen mogen dan niet te ver uit elkaar hangen. In- en uitritten rekent u apart.",
      },
      {
        title: "Wat besparen LED en sensoren in een parkeergarage?",
        intro: "Voor de laag van 40 × 30 meter, waar het licht dag en nacht brandt (8.760 uur per jaar), bij € 0,25 per kWh.",
        head: ["Situatie", "Verbruik per jaar", "Kosten per jaar"],
        rows: [
          ["Oude TL-armaturen, 4.800 W", "42.050 kWh", "€ 10.510"],
          ["LED zonder sensoren, 1.440 W", "12.610 kWh", "€ 3.150"],
          ["LED met sensoren, 70% van de tijd gedimd tot 20%", "5.550 kWh", "€ 1.390"],
        ],
        note: "Hoe vaak uw garage leeg is, bepaalt de winst van de sensoren. De 70 procent is een aanname; bij een bewonersgarage kan het meer zijn, bij een winkelcentrum minder.",
      },
    ],
    advice: [
      ["Waterdichte armaturen langs de rijbanen", "Een waterdicht LED-armatuur (IP65, IK08 of hoger) boven de rijbaan verlicht ook de koppen van de parkeervakken. Plaats ze in de lengterichting van de rijbaan."],
      ["Sensoren met terugdimmen", "Armaturen die terugdimmen naar 10 tot 30 procent als er niemand is, en volledig opkomen bij een auto of voetganger, besparen extra in alle uren dat er niemand rijdt of loopt. Hoeveel, hangt af van de bezetting van uw garage."],
      ["In- en uitritten extra licht", "Overdag is de overgang van buiten naar binnen groot. Bij in- en uitritten vraagt de norm daarom overdag meer licht (300 lux) dan 's nachts (75 lux)."],
      ["Noodverlichting op vluchtroutes", "Trappenhuizen, voetgangersroutes en uitgangen hebben noodverlichting en vluchtwegaanduiding nodig. Neem die mee in hetzelfde plan."],
    ],
    pitfalls: [
      "Armaturen dwars boven de parkeervakken, waardoor auto's schaduw geven op de rijbaan.",
      "Geen sensoren: het licht brandt 8.760 uur per jaar op vol vermogen.",
      "Armaturen met een lage IK-klasse op plekken waar busjes met een dakrek rijden.",
    ],
    faq: [
      ["Welke LED-verlichting is geschikt voor een parkeergarage?", "Een gesloten armatuur van 120 of 150 cm met IP65 en een hoge slagvastheid (IK08 of hoger). Kies een uitvoering die kan dimmen op een sensor, want het licht brandt vaak dag en nacht."],
      ["Geldt dezelfde norm voor een parkeerterrein buiten?", "Nee. Voor een parkeerterrein buiten geldt EN 12464-2, met andere waarden en met regels voor lichthinder. Zie de pagina over terreinverlichting."],
      ["Moet het licht in een parkeergarage altijd aan blijven?", "Helemaal uit is onveilig en onprettig als er iemand binnenkomt. Terugdimmen naar 10 tot 30 procent werkt beter: er blijft zicht en het licht komt direct op bij beweging."],
      ["Hoeveel lux is nodig in een parkeergarage?", "NEN-EN 12464-1 vraagt 75 lux op rijbanen en parkeervakken, 300 lux overdag bij in- en uitritten (75 lux 's nachts) en 300 lux bij kassa's en betaalautomaten."],
      ["Wat levert LED met sensoren op in een parkeergarage?", "Ten opzichte van oudere TL-armaturen (ca. 48 lm/W als systeem) verbruikt LED van 130 lm/W voor hetzelfde licht ongeveer 60 procent minder. Met sensoren die terugdimmen als er niemand is, bespaart u daarbovenop in alle lege uren. De tool rekent de LED-besparing voor uw garage uit."],
      ["Is LED in een parkeergarage verplicht?", "Valt de locatie onder de energiebesparingsplicht (vanaf 50.000 kWh of 25.000 m³ aardgasequivalent per jaar), dan moet u maatregelen nemen die zich binnen vijf jaar terugverdienen. In een garage waar de verlichting dag en nacht brandt, haalt LED met aanwezigheidsdetectie die grens vaak ruim. Reken het voor uw eigen garage na met de tool hierboven."],
    ],
    related: [
      { href: "/lichtplan/terrein/", label: "Verlichting parkeerterrein buiten" },
      { href: "/artikelen/verlichting-met-bewegingssensor/", label: "Verlichting met bewegingssensor" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
      { href: "/artikelen/led-buis-of-nieuw-armatuur/", label: "LED-buis of nieuw armatuur?" },
      { href: "/lichtplan/magazijn/", label: "Lichtplan voor een magazijn" },
    ],
  },
  {
    slug: "horeca",
    title: "Horecaverlichting: lichtplan voor keuken, restaurant en bar",
    description:
      "Verlichting voor uw horecazaak: 500 lux in de keuken, sfeer in het restaurant. Bereken gratis hoeveel LED-armaturen uw keuken nodig heeft, met verbruik en terugverdientijd.",
    h1: "Lichtplan en verlichting voor horeca",
    intro:
      "In een horecazaak heeft elke ruimte een ander doel. De keuken is een werkplek met een harde eis uit de norm; in het restaurant draait het om sfeer, en daar schrijft de norm geen lichtniveau voor. Reken hieronder de keuken door, en lees verderop hoe u restaurant en bar aanpakt.",
    photo: "horeca",
    normKeys: [],
    norms: {
      intro: "Eisen uit NEN-EN 12464-1:2021, tabel 37 (horeca). De tool rekent de bedrijfskeuken door met deze waarden.",
      head: ["Ruimte", "Verlichtingssterkte", "Gelijkmatigheid U0", "Verblinding UGR", "Kleurweergave Ra"],
      rows: [
        ["Bedrijfskeuken", "500 lux", "≥ 0,60", "≤ 22", "≥ 80"],
        ["Receptie, kassa, portiersbalie", "300 lux", "≥ 0,60", "≤ 22", "≥ 80"],
        ["Buffet", "300 lux", "≥ 0,60", "≤ 22", "≥ 80"],
        ["Zelfbedieningsrestaurant", "200 lux", "≥ 0,40", "≤ 22", "≥ 80"],
        ["Vergader- en zaalruimte", "500 lux, regelbaar", "≥ 0,60", "≤ 19", "≥ 80"],
        ["Restaurant, eetzaal, feestzaal", "geen eis: afstemmen op de sfeer", "–", "–", "≥ 80"],
        ["Gang (hotel)", "100 lux, 's nachts lager", "≥ 0,40", "≤ 25", "≥ 80"],
      ],
      note: "Tussen keuken en restaurant hoort volgens de norm een overgangszone, zodat de ogen van het personeel kunnen wennen. Een bar staat niet apart in de tabel.",
    },
    preset: {
      label: "Horecakeuken",
      room: { type: "keuken", ceilingHeight: 2.7, ceilingType: "gips", environment: "vochtig" },
      width: 8,
      depth: 5,
      kelvin: 4000,
      current: "tl-t8",
    },
    example: { w: 8, d: 5, text: "Een restaurantkeuken van 8 × 5 meter met een plafond op 2,7 meter, nu verlicht met TL-armaturen." },
    advice: [
      ["Keuken: waterdicht en goed schoon te maken", "In een keuken komen damp en vet in het armatuur. Kies een gesloten armatuur met minimaal IP54, beter IP65, en een glad afdekscherm dat u kunt afnemen. 4000 K helpt om de kleur van vlees, vis en groente goed te beoordelen."],
      ["Restaurant: sfeer met dimbaar warm licht", "Voor de eetzaal geeft de norm alleen een kleurweergave van minimaal Ra 80. Kies 2700 of 3000 K, liefst Ra 90, en maak het licht dimbaar: lichter tijdens de lunch, gedempt in de avond. Licht op de tafels en accenten op wanden werken beter dan één vlak plafondlicht."],
      ["Bar en buffet: licht waar het werk is", "Achter de bar en bij het buffet wordt gewerkt en afgerekend: daar hoort 300 lux. Richt spots op het werkblad en het buffet, niet in de ogen van gasten aan de bar."],
      ["Regelen per zone", "Keuken, eetzaal, terras en toiletten hebben elk andere tijden. Aparte groepen met een tijdschakeling of aanwezigheidssensor in toiletten en opslag voorkomen dat er licht brandt voor niemand."],
    ],
    pitfalls: [
      "In de keuken open armaturen of losse TL-buizen: vet en damp vervuilen ze snel, en een gebroken buis boven voedsel is een risico.",
      "Koel daglichtwit (6500 K) in het restaurant: het oogt kil en gasten blijven korter.",
      "Eén schakelaar voor alles: het restaurantlicht brandt dan net zo lang als de keuken.",
    ],
    faq: [
      ["Hoeveel lux is nodig in een horecakeuken?", "NEN-EN 12464-1:2021 vraagt gemiddeld 500 lux in een keuken, met een gelijkmatigheid van minimaal 0,6, UGR 22 en kleurweergave Ra 80. Op werkplekken waar de omstandigheden het vragen, kan de ontwerper dat verhogen."],
      ["Hoeveel lux is nodig in een restaurant?", "Daar geeft de norm geen getal. De verlichting moet passen bij de gewenste sfeer; alleen een kleurweergave van minimaal Ra 80 is vastgelegd. Voor een zelfbedieningsrestaurant geldt wel 200 lux, en voor een buffet 300 lux."],
      ["Welke lichtkleur kies ik voor horeca?", "In de keuken 4000 K: neutraal, zodat u kleur en garing goed ziet. In het restaurant 2700 tot 3000 K, voor een warme sfeer. Houd per ruimte één lichtkleur aan."],
      ["Waarom zijn armaturen in een keuken waterdicht?", "Damp, vet en schoonmaakmiddelen komen in open armaturen terecht. Een gesloten armatuur met een hoge IP-waarde blijft langer schoon, gaat langer mee en is veilig af te nemen bij het schoonmaken."],
    ],
    related: [
      { href: "/artikelen/nen-en-12464-1/", label: "NEN-EN 12464-1 in begrijpelijke taal" },
      { href: "/lichtplan/winkel/", label: "Lichtplan winkel" },
      { href: "/tl-naar-led/", label: "TL naar LED keuzehulp" },
    ],
  },
  {
    slug: "showroom",
    title: "Showroomverlichting: lichtplan voor showroom en etalage",
    description:
      "Verlichting voor uw showroom: 300 lux algemeen, accentlicht op de producten en een goede kleurweergave. Bereken gratis hoeveel LED-armaturen uw showroom nodig heeft.",
    h1: "Lichtplan en verlichting voor showrooms",
    intro:
      "In een showroom verkoopt het licht mee. Auto's, keukens, meubels of tegels moeten er op hun best uitzien, en klanten moeten prijzen en details goed kunnen zien. Bereken hieronder het algemene licht; accentverlichting op de producten werken we daarna samen met u uit.",
    photo: "showroom",
    normKeys: [],
    norms: {
      intro: "Een showroom staat niet apart in NEN-EN 12464-1:2021. Wij rekenen met de eisen voor tentoonstellingsruimtes (tabel 39) en voor winkels (tabel 35).",
      head: ["Ruimte", "Verlichtingssterkte", "Gelijkmatigheid U0", "Verblinding UGR", "Kleurweergave Ra"],
      rows: [
        ["Tentoonstellings- en beurshal", "300 lux", "≥ 0,40", "≤ 22", "≥ 80"],
        ["Verkoopruimte algemeen", "300 lux", "≥ 0,40", "≤ 22", "≥ 80"],
        ["Kassa en balie", "500 lux", "≥ 0,60", "≤ 19", "≥ 80"],
        ["Paskamer", "300 lux", "≥ 0,40", "–", "≥ 90"],
      ],
      note: "Bij schappen en wanden vraagt de norm ook voldoende verticale verlichtingssterkte. Voor de etalage geeft de norm geen eis.",
    },
    preset: {
      label: "Showroom",
      room: { type: "showroom", ceilingHeight: 4, ceilingType: "beton" },
      width: 20,
      depth: 15,
      kelvin: 4000,
      current: "tl-t8",
    },
    example: { w: 20, d: 15, text: "Een showroom van 20 × 15 meter met een plafond op 4 meter, nu verlicht met TL-armaturen." },
    advice: [
      ["Twee lagen: algemeen licht en accent", "Het algemene licht zorgt dat de ruimte overal goed verlicht is (300 lux). Daarbovenop zetten richtbare spots de producten in de verf. Een accent dat drie tot vijf keer zo helder is als de omgeving valt duidelijk op."],
      ["Kleurweergave Ra 90", "De norm vraagt Ra 80, maar voor lak, hout, stof en tegels is Ra 90 duidelijk beter: kleuren zien er dan in de showroom uit zoals bij de klant thuis."],
      ["Lichtkleur passend bij het product", "4000 K voor auto's, techniek en sanitair; 3000 K voor meubels, keukens en hout. Houd per zone één lichtkleur aan."],
      ["Etalage apart schakelen", "Zet de etalage op een eigen groep met een tijdschakelaar. Zo trekt hij 's avonds aandacht zonder dat de hele showroom brandt."],
    ],
    pitfalls: [
      "Alleen spots en geen algemeen licht: harde schaduwen en donkere looproutes.",
      "Spots die in de ogen van klanten schijnen of op glanzende lak spiegelen: richt ze schuin op het product.",
      "Goedkope LED met Ra 80 of lager: kleuren ogen vlak en wijken af van de werkelijkheid.",
    ],
    faq: [
      ["Hoeveel lux is nodig in een showroom?", "Voor het algemene licht 300 lux, gelijk aan een tentoonstellingsruimte of verkoopruimte in NEN-EN 12464-1:2021. Bij de balie en kassa 500 lux. Producten die u wilt laten opvallen, licht u met spots extra aan."],
      ["Welke kleurweergave heb ik nodig?", "Minimaal Ra 80 volgens de norm. Voor producten waar kleur telt, zoals auto's, textiel, hout en tegels, adviseren wij Ra 90 of hoger."],
      ["Hoe verlicht ik een etalage?", "Met richtbare spots op de producten en weinig licht op de ruit, zodat u geen spiegeling krijgt. De norm geeft geen eis; het gaat om opvallen vanaf de straat. Zet de etalage op een tijdschakelaar."],
      ["Kan ik spots en armaturen in één offerte krijgen?", "Ja. De tool rekent het algemene licht door. Geef in het formulier aan welke producten u wilt uitlichten; dan nemen we de accentverlichting mee in de offerte."],
    ],
    related: [
      { href: "/lichtplan/winkel/", label: "Lichtplan winkel" },
      { href: "/artikelen/lumen-en-lux/", label: "Lumen en lux uitgelegd" },
      { href: "/artikelen/ugr-waarde/", label: "UGR-waarde: verblinding uitgelegd" },
    ],
  },
  {
    slug: "terrein",
    title: "Terreinverlichting: lichtplan voor parkeerplaats, laadperron en buitenterrein",
    description:
      "Verlichting voor uw bedrijfsterrein, parkeerplaats of laadperron: welke lichtniveaus EN 12464-2 aanhoudt, wat de regels voor lichthinder zijn en hoe u een plan op maat krijgt.",
    h1: "Terreinverlichting voor bedrijven",
    intro:
      "Een goed verlicht terrein is veiliger voor personeel, bezoekers en vrachtverkeer, en schrikt inbrekers af. Buitenverlichting rekent u anders dan binnen: er is geen plafond dat licht terugkaatst, de mast staat vaak op afstand, en de buren mogen er geen last van hebben. Daarom maken we voor terreinen een plan op maat.",
    photo: "terrein",
    normKeys: [],
    norms: {
      intro: "Richtwaarden voor buitenwerkplekken uit EN 12464-2, zoals licht.de ze voor de editie van 2014 publiceerde. De huidige editie van 2024 werkt met lichtniveaus en contextfactoren; in uw plan rekenen we met die editie.",
      head: ["Toepassing", "Verlichtingssterkte", "Gelijkmatigheid U0"],
      rows: [
        ["Voetpaden op het terrein", "5 lux", "≥ 0,25"],
        ["Verkeer tot 10 km/u (heftrucks, langzaam verkeer)", "10 lux", "≥ 0,40"],
        ["Normaal verkeer tot 40 km/u", "20 lux", "≥ 0,40"],
        ["Laden, lossen en keren van voertuigen", "30 lux, 50 lux om labels te lezen", "≥ 0,40"],
        ["Continu laden en lossen, open laadperrons", "50 lux", "≥ 0,40"],
        ["Parkeerplaats: licht, middel, zwaar verkeer", "5, 10 of 20 lux", "≥ 0,25"],
      ],
      note: "Bron: licht.de, licht.wissen 13 (2012), gebaseerd op het ontwerp dat de editie 2014 werd. Controleer de waarde voor uw situatie altijd in het definitieve lichtplan.",
    },
    custom: {
      label: "Bedrijfsterrein",
      steps: [
        "U stuurt een tekening of luchtfoto van het terrein, met de plekken waar licht nodig is.",
        "Wij bepalen per zone het lichtniveau, kiezen masten of gevelarmaturen en rekenen de verdeling door.",
        "U ontvangt het plan met productlijst en offerte van Lampgoedkoop Pro, excl. btw.",
      ],
      fields: [
        { name: "type", label: "Wat wilt u verlichten?", placeholder: "Bijvoorbeeld: parkeerplaats, laadperron, looproute" },
        { name: "size", label: "Afmetingen of oppervlakte", placeholder: "Bijvoorbeeld: 60 × 40 meter" },
        { name: "mount", label: "Montage", placeholder: "Bijvoorbeeld: aan de gevel op 6 m, of masten" },
      ],
    },
    advice: [
      ["Eerst de zones, dan de armaturen", "Een laadperron vraagt tien keer zoveel licht als een voetpad. Verlicht per zone op het juiste niveau, in plaats van het hele terrein even fel."],
      ["Schakel op tijd en daglicht", "Een tijdklok samen met een daglichtsensor is voor terreinverlichting een erkende energiebesparende maatregel (FG1). Dim 's nachts de zones waar niemand komt, of laat ze reageren op beweging."],
      ["Richt het licht naar beneden", "Armaturen die vlak hangen en niet boven de horizon stralen, geven minder verblinding en minder lichthinder bij de buren. Dat is ook uw zorgplicht onder het Besluit activiteiten leefomgeving."],
      ["Let op de lichtkleur", "3000 K is prettiger in de nacht en geeft minder hinder voor omwonenden en dieren dan koel wit. Voor camerabewaking is een goede gelijkmatigheid belangrijker dan een hoge lichtkleur."],
    ],
    pitfalls: [
      "Breedstralers schuin omhoog richten: veel verblinding, veel klachten, en het licht valt waar u het niet nodig heeft.",
      "Het hele terrein de hele nacht vol aan: buiten de werktijden is een fractie van het licht genoeg.",
      "Alleen naar wattage kijken: bij buitenverlichting bepaalt de lichtverdeling van het armatuur hoeveel masten u nodig heeft.",
    ],
    faq: [
      ["Hoeveel lux is nodig op een parkeerplaats?", "De gangbare richtwaarden uit EN 12464-2 zijn 5 lux bij licht verkeer, 10 lux bij middel verkeer en 20 lux bij zwaar verkeer, met een gelijkmatigheid van 0,25. De editie van 2024 werkt met niveaus die u kunt verhogen of verlagen naar de situatie."],
      ["Hoeveel lux is nodig bij een laadperron?", "Voor continu laden en lossen bij open laadperrons 50 lux. Voor korte handelingen is 20 lux de richtwaarde, en waar labels gelezen moeten worden ook 50 lux."],
      ["Zijn er regels voor lichthinder?", "Er zijn geen landelijke grenswaarden voor terreinverlichting. Onder het Besluit activiteiten leefomgeving geldt een zorgplicht om lichthinder te voorkomen, en uw gemeente kan in het omgevingsplan eigen regels stellen. Veel gemeenten gebruiken de Richtlijn lichthinder van de NSVV als maatstaf."],
      ["Is terreinverlichting een erkende maatregel?", "Ja. Valt u onder de energiebesparingsplicht, dan staat een tijdklok met daglichtregeling voor terrein- en parkeerverlichting op de erkende maatregelenlijst (FG1). Armaturen met TL-buizen buiten vervangt u door LED-armaturen op een natuurlijk moment (GG1)."],
    ],
    related: [
      { href: "/lichtplan/gevel/", label: "Gevelverlichting en lichthinder" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
      { href: "/lichtplan/parkeergarage/", label: "Lichtplan parkeergarage" },
    ],
  },
  {
    slug: "gevel",
    title: "Gevelverlichting: regels voor lichthinder en een plan op maat",
    description:
      "Gevelverlichting voor uw bedrijfspand: welke grenswaarden de NSVV-richtlijn voor lichthinder aanhoudt, wat de wet zegt en hoe u de gevel mooi en zonder hinder verlicht.",
    h1: "Gevelverlichting voor bedrijfspanden",
    intro:
      "Een goed verlichte gevel maakt uw pand 's avonds zichtbaar en geeft een verzorgde indruk. Maar licht dat naar de buren of de hemel straalt, levert klachten op. De kunst is de gevel te verlichten en niet de omgeving. Daarvoor maken we een plan op maat.",
    photo: "gevel",
    normKeys: [],
    norms: {
      title: "Grenswaarden voor lichthinder",
      intro: "Er is geen landelijke lux-grens voor gevelverlichting. Gemeenten gebruiken vaak de Richtlijn lichthinder van de NSVV (2020). Dit zijn de grenswaarden voor licht dat op de gevel van een woning valt, per omgevingszone.",
      head: ["Omgevingszone", "Op de woninggevel 07–23 u", "Op de woninggevel 23–07 u", "Lichtsterkte per armatuur 07–23 u", "Lichtsterkte per armatuur 23–07 u"],
      rows: [
        ["E1: natuurgebied", "2 lux", "1 lux", "2.500 cd", "0 cd"],
        ["E2: landelijk gebied", "5 lux", "1 lux", "7.500 cd", "500 cd"],
        ["E3: stedelijk, woonwijk", "10 lux", "2 lux", "10.000 cd", "1.000 cd"],
        ["E4: stadscentrum, bedrijventerrein", "25 lux", "4 lux", "25.000 cd", "2.500 cd"],
      ],
      note: "Waarden zoals gemeenten ze uit de NSVV-richtlijn overnemen in ruimtelijke plannen. Uw gemeente kan in het omgevingsplan andere regels stellen; voor reclameverlichting hebben veel gemeenten eigen regels.",
      sources: [
        ["IPLO: lichthinder", "https://iplo.nl/thema/licht/lichthinder/"],
        ["Voorbeeld toelichting omgevingszones (ruimtelijkeplannen.nl)", "https://www.ruimtelijkeplannen.nl/documents/NL.IMRO.0448.OSR2021BP0002-on01/b_NL.IMRO.0448.OSR2021BP0002-on01_tb4.pdf"],
      ],
    },
    custom: {
      label: "Gevelverlichting",
      steps: [
        "U stuurt foto's of een aanzicht van de gevel en vertelt wat u wilt uitlichten.",
        "Wij kiezen armaturen, posities en richting, met oog voor de grenswaarden in uw omgevingszone.",
        "U ontvangt het voorstel met productlijst en offerte van Lampgoedkoop Pro, excl. btw.",
      ],
      fields: [
        { name: "facade", label: "Afmetingen van de gevel", placeholder: "Bijvoorbeeld: 30 m breed, 8 m hoog" },
        { name: "zone", label: "Omgeving", placeholder: "Bijvoorbeeld: bedrijventerrein, naast woningen" },
        { name: "goal", label: "Wat wilt u bereiken?", placeholder: "Bijvoorbeeld: logo uitlichten, gevel egaal aanlichten" },
      ],
    },
    tables: [
      {
        title: "Gevel uitlichten of aanlichten: vijf manieren",
        intro: "Aanlichten betekent dat u de hele gevel egaal verlicht. Uitlichten betekent dat u een deel laat opvallen, zoals een ingang, kolom of logo. Vaak is uitlichten genoeg, met minder stroom en minder hinder.",
        head: ["Techniek", "Plaats van het armatuur", "Effect", "Let op"],
        rows: [
          ["Strijklicht", "Vlak bij de gevel, langs de muur gericht", "Laat baksteen en structuur goed zien", "Oneffenheden in stucwerk vallen ook op"],
          ["Egaal aanlichten", "Op enige afstand, met een brede bundel", "Rustig, gelijkmatig beeld", "Meeste kans op strooilicht en hinder"],
          ["Omlaag langs de gevel", "Onder de dakrand of luifel", "Verlicht ook het pad langs het pand", "Minste licht naar de hemel"],
          ["Op en neer", "Halverwege de gevel, tussen ramen of naast deuren", "Verticale lijnen, geschikt voor kolommen", "De bundel omhoog mag niet boven de daklijn uitkomen"],
          ["Logo of ingang", "Kleine spot of verlichte letters", "Trekt de aandacht naar één punt", "Vraag na of er reclameregels gelden"],
        ],
      },
      {
        title: "Welke bundel en lichtkleur bij uw gevel?",
        intro: "Het materiaal bepaalt hoeveel licht de gevel terugkaatst. Een donkere gevel vraagt meer licht dan een witte.",
        head: ["Gevel", "Lichtkleur", "Bundel"],
        rows: [
          ["Rode of bruine baksteen", "2700 tot 3000 K", "Smal, als strijklicht"],
          ["Wit stucwerk", "3000 tot 4000 K", "Breed, op enige afstand"],
          ["Hout", "2700 tot 3000 K", "Smal tot middel"],
          ["Metaal of beplating", "4000 K", "Breed; pas op voor spiegeling"],
          ["Glas", "Licht van binnenuit", "Een glasgevel aanlichten werkt nauwelijks: het licht gaat erdoorheen of spiegelt"],
        ],
      },
    ],
    advice: [
      ["Van dichtbij en naar de gevel toe", "Armaturen dicht bij de gevel, gericht langs de gevel omhoog of omlaag, verlichten het pand en weinig daarbuiten. Van ver weg aanstralen kost meer licht en verblindt sneller."],
      ["Zo min mogelijk boven de daklijn", "Licht dat langs de gevel de lucht in gaat, is verspild en vergroot de hinder. Richt van boven naar beneden waar dat kan, of gebruik armaturen met een smalle bundel."],
      ["Uit in de nacht", "Na 23.00 uur gelden in de richtlijn veel strengere grenswaarden. Een tijdschakelaar die de gevelverlichting om elf uur dimt of uitzet, houdt u ruim binnen de grenzen en scheelt stroom."],
      ["Warm wit en IP65", "3000 K past bij de meeste gevels en oogt rustig. Buitenarmaturen moeten minimaal IP65 zijn."],
    ],
    pitfalls: [
      "Breedstralers op de grond die in de ogen van voorbijgangers of verkeer schijnen.",
      "De hele nacht vol aan: daar komen de meeste klachten van omwonenden vandaan.",
      "Koel wit op baksteen: de gevel oogt grauw. Warm wit haalt de kleur van de steen beter naar voren.",
    ],
    faq: [
      ["Wat is het verschil tussen een gevel aanlichten en uitlichten?", "Bij aanlichten verlicht u de hele gevel zo gelijkmatig mogelijk. Bij uitlichten legt u de nadruk op een onderdeel, zoals de ingang, een kolom of het logo. Uitlichten kost minder stroom."],
      ["Hoe voorkom ik lichthinder door gevelverlichting?", "Verlicht alleen wat nodig is, scherm de lichtbron af zodat niemand erin kijkt, kies warm wit licht en zet de verlichting 's nachts uit. Dat zijn ook de maatregelen die het Informatiepunt Leefomgeving noemt."],
      ["Mag ik mijn gevel zomaar verlichten?", "Meestal wel, maar u heeft een zorgplicht om lichthinder te voorkomen (Besluit activiteiten leefomgeving). Uw gemeente kan in het omgevingsplan eigen regels stellen, bijvoorbeeld voor reclame of in een beschermd gebied. Vraag het bij twijfel na bij de gemeente."],
      ["Hoeveel licht mag er op de woning van de buren vallen?", "Volgens de NSVV-richtlijn lichthinder maximaal 2 tot 25 lux overdag en in de avond, afhankelijk van de omgevingszone, en 1 tot 4 lux tussen 23.00 en 07.00 uur. Het is een richtlijn; gemeenten nemen hem vaak over."],
      ["Wat is een omgevingszone?", "De richtlijn deelt de omgeving in van E1 (natuurgebied, heel donker) tot E4 (stadscentrum of bedrijventerrein). Hoe donkerder de omgeving, hoe strenger de grenzen."],
      ["Welke lichtkleur is het mooist op een gevel?", "Voor baksteen en hout meestal 2700 tot 3000 K. Voor moderne gevels van glas, staal of wit stucwerk kan 4000 K mooi zijn. Houd één lichtkleur per gevel aan."],
    ],
    related: [
      { href: "/lichtplan/terrein/", label: "Terreinverlichting" },
      { href: "/lichtplan/showroom/", label: "Lichtplan showroom" },
      { href: "/artikelen/lumen-en-lux/", label: "Lumen en lux uitgelegd" },
    ],
  },
  {
    slug: "sportveld",
    title: "Sportveldverlichting: lux-eisen voor voetbal, tennis en hockey",
    description:
      "LED-verlichting voor uw sportveld: welke lux de KNVB en de KNLTB vragen, de klassen uit EN 12193, de regels voor uitschakelen om 23.00 uur en hoe u een plan op maat krijgt.",
    h1: "Sportveldverlichting met LED",
    intro:
      "Sportverenigingen en gemeenten stappen massaal over op LED: het verbruik daalt flink, het licht is gelijkmatiger en het veld is direct op volle sterkte. Welk lichtniveau u nodig heeft, hangt af van de sport en het niveau waarop gespeeld wordt. Een sportveld rekenen we altijd op maat door.",
    photo: "sportveld",
    normKeys: [],
    norms: {
      intro: "Gemiddelde verlichtingssterkte en gelijkmatigheid voor buitenvelden. Klasse I is topsport en wedstrijden met publiek, klasse II wedstrijden en training op niveau, klasse III recreatie en training.",
      head: ["Sport en klasse", "Verlichtingssterkte", "Gelijkmatigheid U0", "Kleurweergave Ra"],
      rows: [
        ["Voetbal, klasse I (EN 12193)", "500 lux", "≥ 0,70", "–"],
        ["Voetbal, klasse II (EN 12193)", "200 lux", "≥ 0,60", "–"],
        ["Voetbal, klasse III (EN 12193)", "75 lux", "≥ 0,50", "–"],
        ["Voetbal, officiële KNVB-wedstrijden", "200 lux (gebruikswaarde)", "–", "–"],
        ["Tennis buiten, klasse I", "500 lux", "≥ 0,70", "≥ 70"],
        ["Tennis buiten, klasse II (officiële KNLTB-wedstrijden: 300 lux)", "300 lux", "≥ 0,70", "≥ 60"],
        ["Tennis buiten, klasse III", "200 lux", "≥ 0,60", "≥ 60"],
      ],
      note: "Tennis volgens de NOC*NSF-KNLTB-norm, die aansluit op EN 12193. Voor hockey en andere sporten gelden eisen van de eigen bond; die nemen we mee in uw plan.",
      sources: [
        ["KNVB: eisen aan verlichting", "https://www.knvb.nl/node/69179"],
        ["Basisdocument ledverlichting tennisbanen (KNLTB)", "https://acc.centrecourt.nl/media/no2m5sbl/basisdocument-ledverlichting-tennisbanen.pdf"],
        ["Bruidsschat omgevingsplan, art. 22.239 (IPLO)", "https://iplo.nl/publish/pages/191167/bruidsschat-omgevingsplan-artikelen-stb-versie-29-06-2026.pdf"],
      ],
    },
    custom: {
      label: "Sportveld",
      steps: [
        "U geeft de sport, het aantal velden en de bestaande masten door.",
        "Wij rekenen de verlichting per veld door op het gewenste niveau, met aandacht voor strooilicht naar de omgeving.",
        "U ontvangt het plan met productlijst en offerte van Lampgoedkoop Pro, excl. btw.",
      ],
      fields: [
        { name: "sport", label: "Sport en aantal velden", placeholder: "Bijvoorbeeld: 2 voetbalvelden, 4 tennisbanen" },
        { name: "level", label: "Gebruik", placeholder: "Bijvoorbeeld: training en competitie" },
        { name: "masts", label: "Bestaande masten", placeholder: "Bijvoorbeeld: 6 masten van 18 m" },
      ],
    },
    advice: [
      ["Kies het niveau per veld", "Een trainingsveld heeft genoeg aan klasse III, het hoofdveld met competitiewedstrijden aan klasse II. Met dimbare LED kunt u op één veld beide: vol voor wedstrijden, gedimd voor training."],
      ["Bestaande masten hergebruiken", "Vaak kunnen de masten blijven staan en vervangt u alleen de armaturen. Laat de mast wel controleren op het gewicht en de windbelasting van de nieuwe armaturen."],
      ["Strooilicht beperken", "Moderne LED-schijnwerpers met een scherpe afscherming houden het licht op het veld. Dat voorkomt klachten van omwonenden en is beter voor dieren rond het sportpark."],
      ["Uit om 23.00 uur", "Buitensportverlichting moet uit tussen 23.00 en 07.00 uur en als er niet gesport of onderhouden wordt. Een tijdschakeling of besturing per veld regelt dat automatisch."],
    ],
    pitfalls: [
      "Alle velden op het hoogste niveau verlichten: dat kost veel meer armaturen en stroom dan nodig.",
      "Nieuwe armaturen op oude masten zonder de constructie te laten controleren.",
      "Geen regeling per veld: het licht brandt dan op velden waar niemand traint.",
    ],
    faq: [
      ["Hoeveel lux is nodig op een voetbalveld?", "Voor officiële KNVB-wedstrijden is verlichting met een gebruikswaarde van 200 lux verplicht. EN 12193 hanteert voor voetbal buiten 75 lux voor training en recreatie (klasse III), 200 lux voor wedstrijden (klasse II) en 500 lux voor topsport (klasse I)."],
      ["Hoeveel lux is nodig op een tennisbaan?", "Voor officiële KNLTB-wedstrijden 300 lux met een gelijkmatigheid van 0,7. Recreatief tennis kan met 200 lux, topsport vraagt 500 lux."],
      ["Hoe laat moet de sportveldverlichting uit?", "Tussen 23.00 en 07.00 uur moet de verlichting van buitensportvelden uit, en ook als er niet gesport of onderhouden wordt. Uitzonderingen zijn er voor festiviteiten en evenementen die de gemeente aanwijst. De regel staat in de bruidsschat van het omgevingsplan (artikel 22.239); uw gemeente kan hem aanpassen."],
      ["Hoeveel bespaart LED op een sportveld?", "Dat hangt af van de oude installatie, het aantal branduren en of u dimt bij training. Wij rekenen het in het plan voor uw velden uit, met verbruik en terugverdientijd."],
    ],
    related: [
      { href: "/lichtplan/padel/", label: "Padelbaanverlichting" },
      { href: "/lichtplan/terrein/", label: "Terreinverlichting" },
      { href: "/artikelen/lumen-en-lux/", label: "Lumen en lux uitgelegd" },
    ],
  },
  {
    slug: "padel",
    title: "Padelbaanverlichting: hoeveel lux en welke armaturen?",
    description:
      "LED-verlichting voor padelbanen binnen en buiten: richtwaarden voor recreatie en wedstrijden, verblinding door het glas en een plan op maat met offerte.",
    h1: "Verlichting voor padelbanen",
    intro:
      "Padel groeit hard, en een padelbaan vraagt iets anders dan een tennisbaan: de baan is kleiner, de bal komt hoog van de glazen wanden en spelers kijken veel omhoog. Verblinding is daarom het grootste aandachtspunt. Wij rekenen uw banen op maat door.",
    photo: "padel",
    normKeys: [],
    norms: {
      intro: "Richtwaarden die fabrikanten opgeven op basis van de prestatie-eisen van de KNLTB. Vraag de actuele eisen voor uw competitie altijd na bij de KNLTB.",
      head: ["Niveau", "Buiten", "Binnen", "Gelijkmatigheid U0"],
      rows: [
        ["Recreatief", "200 lux", "300 lux", "≥ 0,50"],
        ["Nationale competitie", "300 lux", "500 lux", "≥ 0,70"],
        ["Internationaal", "500 lux", "750 lux", "≥ 0,70"],
      ],
      note: "Bron: fabrikantdocumentatie met de KNLTB-prestatie-eisen (2023). Voor buitenbanen geldt ook de regel dat de verlichting tussen 23.00 en 07.00 uur uit moet.",
    },
    custom: {
      label: "Padelbaan",
      steps: [
        "U geeft het aantal banen door, binnen of buiten, en het niveau waarop gespeeld wordt.",
        "Wij kiezen armaturen en posities, zo dat spelers niet in het licht kijken bij een hoge bal.",
        "U ontvangt het plan met productlijst en offerte van Lampgoedkoop Pro, excl. btw.",
      ],
      fields: [
        { name: "courts", label: "Aantal banen", placeholder: "Bijvoorbeeld: 4 banen" },
        { name: "where", label: "Binnen of buiten", placeholder: "Bijvoorbeeld: buiten, met bestaande palen" },
        { name: "level", label: "Gebruik", placeholder: "Bijvoorbeeld: recreatief en competitie" },
      ],
    },
    tables: [
      {
        title: "Padelbaanverlichting automatisch schakelen",
        intro: "Bij een onbemande baan wilt u licht als er gespeeld wordt, en geen licht als de baan leeg is. Dit zijn de gangbare manieren.",
        head: ["Manier", "Hoe het werkt", "Past bij"],
        rows: [
          ["Drukknop met timer", "Speler drukt, licht gaat na een vaste tijd uit", "Kleine vereniging, één of twee banen"],
          ["Tijdschakelaar", "Licht volgt vaste speeltijden en gaat om 23.00 uur uit", "Vaste trainingsavonden, buitenbanen"],
          ["Koppeling met het reserveringssysteem", "Het licht gaat per baan aan bij de start van een boeking en erna weer uit", "Padelclub of hal met online boeken"],
          ["Aanwezigheidssensor", "Licht dimt of dooft als er niemand op de baan is", "Als aanvulling, tegen vergeten licht"],
        ],
        note: "Werkt u met een boekingssysteem zoals Playtomic, vraag dan bij die leverancier na welke lichtsturing het ondersteunt. Kies de armaturen en drivers pas daarna.",
      },
      {
        title: "Wat kost de verlichting van een padelbaan aan stroom?",
        intro: "Rekenvoorbeeld voor één baan met acht armaturen van 200 W, samen 1,6 kW, bij € 0,25 per kWh.",
        head: ["Gebruik per jaar", "Verbruik op vol vermogen", "Kosten", "Gedimd tot 60%"],
        rows: [
          ["500 uur", "800 kWh", "€ 200", "€ 120"],
          ["1.000 uur", "1.600 kWh", "€ 400", "€ 240"],
          ["2.000 uur", "3.200 kWh", "€ 800", "€ 480"],
        ],
        note: "Aantal en vermogen zijn een aanname om mee te rekenen, geen advies. Het juiste aantal volgt uit het lichtplan voor uw baan.",
      },
    ],
    advice: [
      ["Armaturen buiten de baan", "Plaats de armaturen langs de zijkanten, buiten het speelveld en niet recht boven de baan. Dan kijken spelers bij een lob niet recht in het licht."],
      ["Let op het glas", "De glazen achterwanden weerspiegelen licht. Armaturen met een asymmetrische bundel en afscherming voorkomen dat spelers en publiek verblind worden."],
      ["Dimbaar voor training en wedstrijd", "Met dimbare armaturen speelt u recreatief op een lager niveau en zet u het licht hoger bij competitie. Dat scheelt stroom."],
      ["Buiten: uit om 23.00 uur", "Ook voor buiten-padelbanen geldt dat de verlichting tussen 23.00 en 07.00 uur uit moet, en als er niet gespeeld wordt. Een tijdschakeling of reserveringskoppeling regelt dat."],
    ],
    pitfalls: [
      "Armaturen recht boven de baan: bij elke hoge bal kijken spelers in de lamp.",
      "Te weinig licht op de achterwanden: spelers verliezen de bal na een rebound.",
      "Buitenbanen zonder afscherming naar de omgeving: klachten van omwonenden.",
    ],
    faq: [
      ["Kan de verlichting van een padelbaan automatisch aan en uit?", "Ja. Dat kan met een knop en timer, een tijdschakelaar of een koppeling met het reserveringssysteem. Met een koppeling brandt het licht alleen tijdens een geboekte baan."],
      ["Wat kost de verlichting van een padelbaan per uur?", "Dat is het vermogen maal de stroomprijs. Een baan met 1,6 kW aan LED-verlichting kost bij € 0,25 per kWh ongeveer € 0,40 per uur."],
      ["Hoeveel lux heeft een padelbaan nodig?", "Fabrikanten geven op basis van de KNLTB-eisen voor buitenbanen 200 lux recreatief, 300 lux voor nationale competitie en 500 lux internationaal. Binnen liggen de waarden hoger: 300, 500 en 750 lux. Vraag voor uw competitie de actuele eisen na bij de KNLTB."],
      ["Hoeveel armaturen heeft een padelbaan nodig?", "Dat hangt af van het niveau, de hoogte van de palen en het armatuur. Gangbaar is een opstelling met armaturen aan beide lange zijden; wij rekenen het voor uw baan uit."],
      ["Mag de verlichting van een padelbaan 's avonds aan?", "Buiten moet sportverlichting uit tussen 23.00 en 07.00 uur en als er niet gesport wordt. Uw gemeente kan in het omgevingsplan andere tijden vastleggen."],
      ["Kan ik bestaande tennisverlichting gebruiken voor padel?", "Soms, als u een tennisbaan ombouwt tot padelbanen. Maar de banen zijn kleiner en de lichtverdeling moet anders. Laat de bestaande opstelling doorrekenen voordat u besluit."],
    ],
    related: [
      { href: "/lichtplan/sportveld/", label: "Sportveldverlichting" },
      { href: "/artikelen/ugr-waarde/", label: "Verblinding (UGR) uitgelegd" },
      { href: "/lichtplan/terrein/", label: "Terreinverlichting" },
    ],
  },
  {
    slug: "stal",
    title: "Stalverlichting: wettelijke eisen en LED voor varkens, pluimvee en melkvee",
    description:
      "LED-stalverlichting: wat het Besluit houders van dieren vraagt voor varkens, pluimvee en kalkoenen, het advies voor melkvee, en een plan op maat met offerte.",
    h1: "Stalverlichting met LED",
    intro:
      "In een stal is licht geen bijzaak: voor een aantal diersoorten staat het minimale lichtniveau en de donkerperiode in de wet, en bij melkvee heeft licht invloed op de productie. Daarbij moeten armaturen tegen vocht, stof en ammoniak kunnen. Wij maken voor uw stal een plan op maat.",
    photo: "stal",
    normKeys: [],
    norms: {
      title: "Wat de wet vraagt",
      intro: "Eisen uit het Besluit houders van dieren en, voor vleeskuikens, EU-richtlijn 2007/43/EG. Voor alle dieren geldt: geen permanente duisternis en geen permanent kunstlicht, en genoeg licht om de dieren op elk moment te kunnen controleren.",
      head: ["Dier", "Lichtniveau", "Licht- en donkerperiode"],
      rows: [
        ["Varkens", "minimaal 40 lux, verticaal gemeten op dierhoogte", "minimaal 8 uur per dag licht"],
        ["Vleeskuikens", "minimaal 20 lux op ooghoogte, over minimaal 80% van het leefoppervlak", "minimaal 6 uur donker per 24 uur, waarvan 4 uur aaneengesloten"],
        ["Leghennen", "geen getal in de wet", "8 uur aaneengesloten donker per 24 uur, met een schemerperiode"],
        ["Kalkoenen", "minimaal 20 lux", "8 uur rustperiode"],
        ["Konijnen", "voedsters minimaal 20 lux gedurende 8 uur", "minimaal 8 uur licht en 8 uur donker"],
        ["Kalveren", "geen getal; daglicht via lichtdoorlatend materiaal (2% of 5% van de vloer)", "–"],
        ["Melkvee (advies, geen wet)", "150 tot 200 lux", "16 uur licht, 8 uur donker"],
      ],
      note: "Het advies voor melkvee komt uit praktijkonderzoek van Wageningen UR. Voor paarden geeft de wet geen lichtniveau.",
      sources: [
        ["Besluit houders van dieren (BWBR0035217)", "https://wetten.overheid.nl/BWBR0035217/"],
        ["Richtlijn 2007/43/EG, vleeskuikens", "https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32007L0043"],
        ["Wageningen UR, PraktijkRapport Rundvee 34", "https://edepot.wur.nl/34273"],
      ],
    },
    custom: {
      label: "Stal",
      steps: [
        "U geeft het soort dieren, de afmetingen van de stal en de hoogte van de nok en goot door.",
        "Wij rekenen het lichtniveau op dierhoogte door, met armaturen die geschikt zijn voor stallen.",
        "U ontvangt het plan met productlijst en offerte van Lampgoedkoop Pro, excl. btw.",
      ],
      fields: [
        { name: "animals", label: "Diersoort en aantal", placeholder: "Bijvoorbeeld: 120 melkkoeien" },
        { name: "size", label: "Afmetingen van de stal", placeholder: "Bijvoorbeeld: 60 × 30 m, goot 4 m, nok 9 m" },
        { name: "now", label: "Huidige verlichting", placeholder: "Bijvoorbeeld: 30 TL-armaturen 2 × 58 W" },
      ],
    },
    advice: [
      ["Meet op dierhoogte", "De wettelijke eisen gelden op de hoogte van het dier, niet op de vloer of op werkhoogte. Een plan voor een varkensstal rekent dus anders dan een plan voor een werkplaats."],
      ["Armaturen voor de stalomgeving", "Kies gesloten armaturen met minimaal IP65 en vraag na of ze bestand zijn tegen ammoniak en reinigen met de hogedrukspuit. Gewone armaturen verkleuren en gaan snel stuk."],
      ["Licht- en donkerritme automatiseren", "Een tijdschakeling of lichtcomputer met schemerfunctie zorgt dat de licht- en donkerperiodes elke dag kloppen, ook in het weekend. Voor leghennen is een schemerperiode verplicht."],
      ["Gelijkmatig licht", "Bij vleeskuikens moet 80% van het leefoppervlak het minimumniveau halen. Meer armaturen met minder vermogen geven een gelijkmatiger beeld dan een paar zware lampen."],
    ],
    pitfalls: [
      "Armaturen zonder ammoniakbestendigheid: verkleurde kappen, corrosie en uitval binnen een paar jaar.",
      "Meten op de vloer in plaats van op dierhoogte: dan haalt u op papier de norm, maar in de praktijk niet.",
      "Licht met de hand aan- en uitzetten: de verplichte donkerperiode wordt dan snel vergeten.",
    ],
    faq: [
      ["Hoeveel lux is verplicht in een varkensstal?", "Minimaal 40 lux, verticaal gemeten op de hoogte van de dieren, gedurende minimaal 8 uur per dag. Zo staat het in artikel 2.23 van het Besluit houders van dieren."],
      ["Hoeveel lux hebben vleeskuikens nodig?", "Minimaal 20 lux op ooghoogte van de dieren, over minimaal 80% van het leefoppervlak. Vanaf dag 7 tot 3 dagen voor het slachten moeten de dieren per 24 uur minimaal 6 uur donker hebben, waarvan 4 uur aaneengesloten."],
      ["Hoeveel licht hebben melkkoeien nodig?", "Daar is geen wettelijke eis voor. Onderzoek van Wageningen UR adviseert 16 uur licht van 150 tot 200 lux en 8 uur donker: dat geeft een hogere melkgift dan korter licht."],
      ["Welke lichtkleur gebruik ik in een stal?", "Voor de meeste stallen neutraal wit (4000 K). Voor pluimvee gebruiken sommige houders speciaal licht; geef het in de aanvraag aan, dan nemen we het mee."],
    ],
    related: [
      { href: "/tl-naar-led/", label: "TL naar LED keuzehulp" },
      { href: "/energiebesparingsplicht/", label: "Energiebesparingsplicht en verlichting" },
      { href: "/artikelen/lumen-en-lux/", label: "Lumen en lux uitgelegd" },
    ],
  },
];

export const sectorLabel = (s: Sector) => s.preset?.label ?? s.custom?.label ?? s.slug;

export const sectorBySlug = (slug: string) => SECTORS.find((s) => s.slug === slug);

/** Rekent de voorbeeldruimte door met dezelfde module als de tool, zodat de getallen op de pagina kloppen. */
export function sectorExample(s: Sector) {
  if (!s.preset || !s.example) return null;
  const room: Room = {
    id: "voorbeeld",
    name: s.preset.label,
    type: s.preset.room.type,
    x: 1,
    y: 1,
    w: s.example.w,
    h: s.example.d,
    ceilingHeight: s.preset.room.ceilingHeight ?? 3,
    ceilingType: s.preset.room.ceilingType ?? "systeemplafond",
    environment: s.preset.room.environment ?? "normaal",
    preference: "auto",
    mode: "nieuw",
  };
  const plan = calculate({
    version: 1,
    canvas: { width: s.example.w + 2, height: s.example.d + 2 },
    background: null,
    settings: { kwhPrice: 0.25, kelvin: s.preset.kelvin ?? 4000, current: s.preset.current },
    rooms: [room],
    workstations: [],
  });
  return { plan, r: plan.rooms[0] };
}
