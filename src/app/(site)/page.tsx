import type { Metadata } from "next";
import Link from "next/link";
import { HomeShop } from "@/components/shop/HomeShop";
import { OfferBanner } from "@/components/shop/OfferBanner";
import { SourceLink } from "@/components/shop/SourceLink";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { publishedPacks } from "@/content/packs";
import { FREE_SHIPPING_FROM_CENTS, SHIPPING_FROM_CENTS } from "@/content/shipping";
import { shopConfig } from "@/lib/catalog";
import { getEnvAsync } from "@/lib/env";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { alternates: { canonical: "/" } };
// Formats en vente (papier, unité) réglés depuis /admin.
export const dynamic = "force-dynamic";

// Accueil « boutique » : accroche, packs filtrables par catégorie, fiches de poche, quiz, réassurance.
// L'ancienne page de liens (bio TikTok / Instagram) est sur /liens.
export default async function HomePage() {
  const config = await shopConfig(await getEnvAsync());
  const packs = config.catalog;
  const fromCents = Math.min(...packs.map((p) => p.priceCents));
  // Bloc « fiches de poche » : la vraie photo du premier pack vendu en papier.
  const paperPack = packs.find((p) => p.print && !p.print.soldOut);
  const paperPhoto = paperPack ? publishedPacks().find((p) => p.slug === paperPack.slug)?.print?.photos?.[0] : undefined;

  return (
    <div className="home">
      <OfferBanner />

      <section className="container home-hero">
        <div className="home-hero__card">
          <div className="home-hero__text">
            <p className="home-hero__kicker">Pour les étudiants infirmiers 💙</p>
            <h1>Tes fiches mémo pour réussir stages et partiels</h1>
            <p className="home-hero__lead">Claires, visuelles, sur ton téléphone ou dans ta poche de blouse. Mises à jour offertes.</p>
            <div className="home-hero__ctas">
              <a href="#packs" className="btn btn--primary">
                Voir les fiches
              </a>
              <SourceLink href="/quiz" className="btn btn--secondary">
                Quiz gratuit
              </SourceLink>
            </div>
            <div className="home-hero__foot">
            <p className="home-hero__facts">
              <span>
                <strong>
                  {packs.length} pack{packs.length > 1 ? "s" : ""}
                </strong>{" "}
                de fiches
              </span>
              <span>
                <strong>Numérique</strong> dès {formatPrice(fromCents)}
              </span>
              {paperPack ? (
                <span>
                  <strong>Papier</strong> livré chez toi
                </span>
              ) : null}
            </p>
              {/* Téléphone : la mascotte à côté des chiffres clés. */}
              <Mascot pose="coucou" className="home-hero__mascot home-hero__mascot--phone" />
            </div>
          </div>
          <Mascot pose="coucou" className="home-hero__mascot home-hero__mascot--wide" alt="La mascotte La Petite IDE fait coucou" />
        </div>
      </section>

      <div className="container">
        <HomeShop config={config} />
      </div>

      {paperPack ? (
        <section id="papier" className="container home-paper" aria-labelledby="papier-title">
          <div className="home-paper__card">
            {paperPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={paperPhoto.src} alt={paperPhoto.alt} width={paperPhoto.width} height={paperPhoto.height} loading="lazy" className="home-paper__img" />
            ) : null}
            <div className="home-paper__text">
              <p className="home-paper__kicker">Le plus apprécié en stage</p>
              <h2 id="papier-title">Les fiches de poche, plastifiées</h2>
              <p>À glisser dans ta blouse pour les retrouver en un geste. La version numérique est offerte avec.</p>
              <ul className="home-paper__chips">
                <li>Format de poche</li>
                <li>Carton épais</li>
                <li>Livraison offerte dès {formatPrice(FREE_SHIPPING_FROM_CENTS)}</li>
              </ul>
              <Link href={`/${paperPack.slug}#acheter`} className="btn home-paper__btn">
                Voir les fiches de poche
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="container home-end">
        <div id="quiz" className="home-quiz">
          <div>
            <h2>Teste-toi en 2 minutes</h2>
            <p>Des quiz gratuits sur chaque thème, la correction par email.</p>
            <SourceLink href="/quiz" className="btn home-quiz__btn">
              Lancer un quiz
            </SourceLink>
          </div>
          <Mascot pose="idee" className="home-quiz__mascot" />
        </div>
        <ul className="home-trust">
          <li>
            <Icon name="shield" /> Paiement sécurisé
          </li>
          <li>
            <Icon name="spark" /> Mises à jour offertes
          </li>
          <li>
            <Icon name="truck" /> Livraison dès {formatPrice(SHIPPING_FROM_CENTS)}, offerte dès {formatPrice(FREE_SHIPPING_FROM_CENTS)}
          </li>
        </ul>
      </section>
    </div>
  );
}
