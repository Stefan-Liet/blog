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
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export function photoFor(key?: string): Photo | undefined {
  return key && key in photos ? photos[key as PhotoKey] : undefined;
}
