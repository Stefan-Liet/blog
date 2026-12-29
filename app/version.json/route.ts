export const dynamic = "force-static";

/** Welke commit live staat. scripts/indexnow.mjs wacht hierop voordat het pagina's bij Bing aanmeldt. */
export function GET() {
  return Response.json({ commit: process.env.VERCEL_GIT_COMMIT_SHA ?? null }, { headers: { "X-Robots-Tag": "noindex" } });
}
