"use client";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

/** Une entrée de la recherche : un pack, une fiche d'un pack ou un quiz. */
export interface SearchEntry {
  kind: "pack" | "fiche" | "quiz";
  title: string;
  /** Précision (« Fiche · Les constantes », « Quiz gratuit »…). */
  sub: string;
  href: string;
  /** Mots-clés en plus du titre (description, catégorie…). */
  keywords: string;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const KIND_ICON = { pack: "layers", fiche: "note", quiz: "quiz" } as const;
const KIND_LABEL = { pack: "Pack", fiche: "Fiche", quiz: "Quiz" } as const;

/** « Trouve ta fiche » : recherche instantanée dans tous les packs, fiches et quiz. */
export function HomeSearch({ entries, examples }: { entries: SearchEntry[]; examples: string[] }) {
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const index = useMemo(() => entries.map((e) => ({ e, title: norm(e.title), all: norm(`${e.title} ${e.keywords}`) })), [entries]);

  const query = norm(q);
  const results = useMemo(() => {
    if (query.length < 2) return [];
    const words = query.split(" ");
    return index
      .filter((x) => words.every((w) => x.all.includes(w)))
      .map((x) => ({ ...x, score: (x.title.startsWith(query) ? 0 : x.title.includes(query) ? 1 : 2) + (x.e.kind === "fiche" ? 0 : 0.5) }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 6)
      .map((x) => x.e);
  }, [index, query]);

  // Statistique anonyme : une recherche « posée » (1,2 s sans frappe), une seule fois par texte.
  const sent = useRef(new Set<string>());
  useEffect(() => {
    if (query.length < 3) return;
    const t = window.setTimeout(() => {
      if (sent.current.has(query)) return;
      sent.current.add(query);
      const body = JSON.stringify({ q: query, n: results.length });
      if (!navigator.sendBeacon?.("/api/recherche", new Blob([body], { type: "application/json" }))) {
        void fetch("/api/recherche", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
      }
    }, 1200);
    return () => window.clearTimeout(t);
  }, [query, results.length]);

  // Clic en dehors : ferme la liste.
  useEffect(() => {
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const showList = open && query.length >= 2;

  return (
    <div className="hsearch" ref={box}>
      <label htmlFor={id} className="visually-hidden">
        Trouve ta fiche
      </label>
      <div className="hsearch__field">
        <Icon name="search" />
        <input
          id={id}
          type="search"
          value={q}
          placeholder="Trouve ta fiche : glycémie, brûlure…"
          autoComplete="off"
          enterKeyHint="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        />
      </div>
      {!q ? (
        <p className="hsearch__examples">
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setQ(ex);
                setOpen(true);
              }}
            >
              {ex}
            </button>
          ))}
        </p>
      ) : null}
      {showList ? (
        <div className="hsearch__list" id={`${id}-list`} role="listbox" aria-label="Résultats">
          {results.length ? (
            results.map((r) => (
              <Link key={`${r.kind}:${r.href}:${r.title}`} href={r.href} className="hsearch__item" role="option" aria-selected="false">
                <span className={`hsearch__icon hsearch__icon--${r.kind}`} aria-hidden="true">
                  <Icon name={KIND_ICON[r.kind]} />
                </span>
                <span className="hsearch__text">
                  <strong>{r.title}</strong>
                  <span>
                    {KIND_LABEL[r.kind]} · {r.sub}
                  </span>
                </span>
                <Icon name="arrow" />
              </Link>
            ))
          ) : (
            <p className="hsearch__none">
              <span aria-hidden="true">💡</span> Pas encore de fiche sur « {q.trim()} »… On le note pour nos prochains packs !
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
