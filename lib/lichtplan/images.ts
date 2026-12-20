import { FIXTURES, fixtureImage } from "./calc";
import type { RailStyle } from "./types";

/** Een productfoto per armatuursoort ter illustratie: het eerste armatuur uit ons assortiment met een foto. */
export function kindImage(kind: string, rail?: RailStyle) {
  const f = FIXTURES.find((x) => x.kind === kind && !x.onRequest && (x.image || x.parts?.length));
  const image = f ? fixtureImage(f, 4000, rail) : null;
  return f && image ? { image, name: f.name } : null;
}
