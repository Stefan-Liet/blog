import { FIXTURES } from "./calc";

/** Een productfoto per armatuursoort ter illustratie: het eerste armatuur uit ons assortiment met een foto. */
const BY_KIND: Record<string, { image: string; name: string }> = {};
for (const f of FIXTURES) if (!f.onRequest && f.image && !BY_KIND[f.kind]) BY_KIND[f.kind] = { image: f.image, name: f.name };

export const kindImage = (kind: string) => BY_KIND[kind] ?? null;
