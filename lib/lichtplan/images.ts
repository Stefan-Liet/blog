import { FIXTURES, fixtureImage } from "./calc";
import type { RailStyle } from "./types";

/** Een productfoto per armatuursoort ter illustratie: het eerste armatuur uit ons assortiment met een foto. */
export function kindImage(kind: string, rail?: RailStyle) {
  // Eerst een foto uit het eigen assortiment; anders de illustratie van een armatuur op aanvraag.
  const f =
    FIXTURES.find((x) => x.kind === kind && !x.onRequest && (x.image || x.parts?.length)) ??
    FIXTURES.find((x) => x.kind === kind && x.image);
  const image = f ? fixtureImage(f, 4000, rail) : null;
  return f && image ? { image, name: f.name } : null;
}
