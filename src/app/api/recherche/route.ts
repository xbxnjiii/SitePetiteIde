import { getEnvAsync, siteUrl } from "@/lib/env";
import { isAllowedOrigin } from "@/lib/origin";
import { cleanQuery, recordSearch } from "@/lib/search-stats";

// POST /api/recherche {q, n} — recherche anonyme faite sur l'accueil (texte + nombre de résultats).
export async function POST(request: Request) {
  const env = await getEnvAsync();
  const origin = request.headers.get("origin");
  if (origin && !isAllowedOrigin(origin, siteUrl(env))) return new Response(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { q?: unknown; n?: unknown } | null;
  const q = cleanQuery(body?.q);
  const n = typeof body?.n === "number" && Number.isFinite(body.n) ? body.n : 0;
  if (q.length < 3) return new Response(null, { status: 400 });
  try {
    await recordSearch(env, q, n);
  } catch (err) {
    console.error("recherche:", err instanceof Error ? err.message : err);
  }
  return new Response(null, { status: 204 });
}
