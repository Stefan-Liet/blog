/** Fotografie van de site. Bestanden staan in public/images (WebP, max. 1600 px breed, 3:2). */
export type Photo = { src: string; alt: string; width: number; height: number };

const photo = (name: string, alt: string): Photo => ({ src: `/images/${name}.webp`, alt, width: 1600, height: 1067 });

export const photos = {
  kantoor: photo("kantoor", "Open kantoor met LED-lichtlijnen in het plafond boven rijen bureaus"),
  tekentafel: photo("lichtplan-tekentafel", "Plattegrond met ingetekende armaturen, een luxmeter en een lichtberekening op een laptop"),
  magazijn: photo("magazijn", "Distributiemagazijn met palletstellingen en LED-highbays aan de dakconstructie"),
  werkplaats: photo("werkplaats", "Werkplaats met werkbanken onder LED-armaturen, een monteur aan het werk"),
  tlVervangen: photo("tl-vervangen", "Elektricien op een trap vervangt een TL-buis door een LED-buis in een kantoorgang"),
  winkel: photo("winkel", "Winkelinterieur met LED-railspots en downlights boven de schappen"),
  bedrijfshal: photo("bedrijfshal", "Productiehal met ronde LED-highbays aan de dakspanten, een heftruck en machines"),
  school: photo("school", "Klaslokaal met LED-panelen in het systeemplafond, leerlingen aan tafels en een docent bij het bord"),
  parkeergarage: photo("parkeergarage", "Ondergrondse parkeergarage met waterdichte LED-armaturen boven de rijbanen"),
  horeca: photo("horeca", "Restaurantkeuken met waterdichte LED-armaturen boven de RVS-werkbanken, twee koks aan het werk"),
  showroom: photo("showroom", "Showroom met railspots op een keukenopstelling en downlights in een donker plafond"),
  terrein: photo("terrein", "Bedrijfsterrein met laaddocks en vrachtwagens in de schemering, verlicht door LED-schijnwerpers op masten"),
  gevel: photo("gevel", "Bakstenen kantoorgevel in de avond met warmwitte wandverlichting langs het metselwerk"),
  sportveld: photo("sportveld", "Trainingsveld van een voetbalclub in de avond onder LED-lichtmasten"),
  padel: photo("padel", "Indoor padelbanen achter glas, gelijkmatig verlicht door LED-sportschijnwerpers"),
  stal: photo("stal", "Melkveestal met koeien aan het voerhek en waterdichte LED-lichtlijnen in de nok"),
  overleg: photo("overleg-plattegrond", "Facilitair manager en elektricien bespreken een geprinte plattegrond aan tafel"),
  luxmeter: photo("luxmeter", "Hand met een luxmeter boven een bureau, LED-panelen in het plafond op de achtergrond"),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export function photoFor(key?: string): Photo | undefined {
  return key && key in photos ? photos[key as PhotoKey] : undefined;
}
