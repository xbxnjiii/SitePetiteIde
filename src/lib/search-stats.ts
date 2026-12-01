import "server-only";
import { type AppEnv, siteUrl } from "./env";

// Recherches faites sur l'accueil (« Trouve ta fiche »), sans base de données ni donnée personnelle :
// un objet vide par recherche dans R2, dont le nom contient le jour, l'heure, le nombre de résultats et le texte.
// Les recherches SANS résultat disent quels packs créer ensuite (carte dans /admin).

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
const prefix = (env: AppEnv) => `stats/${new URL(siteUrl(env)).hostname}/recherche/`;

/** Texte normalisé : minuscules, sans accents ni ponctuation, 40 caractères au plus. */
export function cleanQuery(q: unknown): string {
  if (typeof q !== "string") return "";
  return q
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

const toKey = (q: string) => q.replace(/ /g, "_");

export async function recordSearch(env: AppEnv, query: string, results: number): Promise<void> {
  if (!env.PDF_BUCKET || query.length < 3) return;
  const now = Date.now();
  const n = Math.max(0, Math.min(99, Math.floor(results)));
  await env.PDF_BUCKET.put(`${prefix(env)}${dayKey.format(new Date(now))}/${now}.${n}.${toKey(query)}.${crypto.randomUUID().slice(0, 6)}`, "");
}

export interface SearchTerm {
  query: string;
  count: number;
  /** Aucun résultat sur le site : un pack à créer ? */
  missing: boolean;
}

/** Recherches des `days` derniers jours, regroupées par texte (les plus fréquentes d'abord). */
export async function topSearches(env: AppEnv, days = 30, since: number | null = null): Promise<SearchTerm[]> {
  if (!env.PDF_BUCKET) return [];
  const p = prefix(env);
  const from = dayKey.format(new Date(Date.now() - (days - 1) * 86_400_000));
  const byQuery = new Map<string, SearchTerm>();
  let cursor: string | undefined;
  for (let i = 0; i < 10; i++) {
    const res = await env.PDF_BUCKET.list({ prefix: p, limit: 1000, ...(cursor ? { cursor } : { startAfter: `${p}${from}` }) });
    for (const o of res.objects) {
      const [day, rest = ""] = o.key.slice(p.length).split("/");
      const [ts, n, q] = rest.split(".");
      if (!day || day < from || !q || (since !== null && Number(ts) / 1000 <= since)) continue;
      const query = q.replace(/_/g, " ");
      const t = byQuery.get(query) ?? { query, count: 0, missing: true };
      t.count++;
      if (Number(n) > 0) t.missing = false;
      byQuery.set(query, t);
    }
    if (!res.truncated || !res.cursor) break;
    cursor = res.cursor;
  }
  return [...byQuery.values()].sort((a, b) => b.count - a.count);
}
