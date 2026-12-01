"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { formatPrice } from "@/lib/format";
import { lineKey } from "@/lib/cart";
import type { ShopConfig } from "@/lib/catalog";
import { type Added, AddedSheet } from "./PackOffers";
import { addToCart, useCart } from "./cart-store";

/** Nombre de packs à partir duquel les pastilles de catégories s'affichent. */
const SHOW_FILTERS_FROM = 6;

/** Grille des packs de l'accueil : filtre par catégorie et ajout rapide du pack numérique au panier. */
export function HomeShop({ config }: { config: ShopConfig }) {
  const { catalog } = config;
  const categories = [...new Set(catalog.map((p) => p.category).filter((c): c is string => Boolean(c)))];
  const [category, setCategory] = useState<string | null>(null);
  const [added, setAdded] = useState<Added | null>(null);
  const lines = useCart();
  const shown = category ? catalog.filter((p) => p.category === category) : catalog;

  return (
    <section id="packs" className="home-packs" aria-labelledby="packs-title">
      <div className="home-packs__head">
        <h2 id="packs-title">Nos packs</h2>
        {/* Filtres par catégorie : seulement quand il y a assez de packs pour en avoir besoin. */}
        {categories.length > 1 && catalog.length >= SHOW_FILTERS_FROM ? (
          <div className="chips" role="group" aria-label="Catégories">
            <button type="button" className={category === null ? "chip chip--on" : "chip"} aria-pressed={category === null} onClick={() => setCategory(null)}>
              Tout
            </button>
            {categories.map((c) => (
              <button key={c} type="button" className={category === c ? "chip chip--on" : "chip"} aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <ul className="home-grid">
        {shown.map((p) => {
          const inCart = lines.some((l) => l.pack === p.slug);
          const physical = [p.print, p.revision].some((f) => f && !f.soldOut);
          return (
            <li key={p.slug} className={`pcard pcard--${p.tone}`}>
              <Link href={`/${p.slug}`} className="pcard__link">
                <span className="pcard__media">
                  {p.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.thumb.src} alt="" width={p.thumb.width} height={p.thumb.height} loading="lazy" />
                  ) : null}
                  {p.badge ? <span className={p.badge === "Nouveau" ? "pcard__badge pcard__badge--new" : "pcard__badge"}>{p.badge}</span> : null}
                </span>
                <span className="pcard__body">
                  <strong className="pcard__name">{p.name}</strong>
                  <span className="pcard__meta">
                    {p.packCount} {p.packCount > 1 ? p.countWord[1] : p.countWord[0]}
                    {physical ? " · papier dispo" : ""}
                  </span>
                  <span className="pcard__price">dès {formatPrice(p.fromCents)}</span>
                </span>
              </Link>
              <button
                type="button"
                className={inCart ? "pcard__add pcard__add--in" : "pcard__add"}
                aria-label={inCart ? `${p.name} est dans ton panier` : `Ajouter ${p.name} (version numérique) au panier`}
                onClick={() => {
                  const line = { pack: p.slug, format: "pdf" as const, qty: 1 };
                  setAdded({ line, ...addToCart(line) });
                }}
              >
                <Icon name={inCart ? "check" : "plus"} />
              </button>
            </li>
          );
        })}
        <li className="pcard pcard--soon">
          <Mascot pose="idee" className="pcard__mascot" />
          <strong>D&apos;autres packs arrivent</strong>
          <Link href="/contact">Suggère un thème</Link>
        </li>
      </ul>

      {added ? (
        <AddedSheet
          key={lineKey(added.line)}
          added={added}
          pack={catalog.find((p) => p.slug === added.line.pack)!}
          config={config}
          onAdded={(line, r) => setAdded({ line, ...r })}
          onClose={() => setAdded(null)}
        />
      ) : null}
    </section>
  );
}
