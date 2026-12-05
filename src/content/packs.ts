// ============================================================================
//  CATALOGUE DES PACKS — c'est ici qu'on ajoute ou modifie un pack.
// ----------------------------------------------------------------------------
//  - Le prix affiché (priceCents) doit être identique au prix Stripe :
//    après une modification, lancer `npm run stripe:sync` (voir README).
//  - Les PDF sont stockés dans le bucket Cloudflare R2 privé, sous la clé
//    indiquée dans `files[].key`.
//  ⚠️ Textes provisoires à relire et valider par La Petite IDE.
// ============================================================================

export type IconName = "heart" | "lungs" | "thermo" | "gauge" | "drop" | "layers" | "note" | "syringe" | "book";
export type Tone = "blue" | "sky" | "pink";

export interface PackItem {
  title: string;
  icon: IconName;
  description: string;
}

export interface PackFile {
  /** Clé de l'objet dans le bucket R2 privé. */
  key: string;
  /** Nom du fichier reçu par le client. */
  downloadName: string;
  label: string;
}

export interface PackImages {
  /** Visuel carré du pack (aperçus, quiz, page « Tous les packs »), dans public/. */
  card: string;
  /** Visuel de la page de liens (accueil) uniquement. Sinon : `card`. */
  bio?: string;
  /** Visuel détaillé (page de vente), dans public/. */
  sale: string;
  /** Dimensions du visuel de vente [largeur, hauteur]. */
  saleSize: [number, number];
  /** Image de partage réseaux sociaux (1200×630), dans public/. */
  og?: string;
  alt: string;
  /** Images supplémentaires du carrousel de la page de vente (après le visuel carré). */
  gallery?: { src: string; width: number; height: number; alt: string; label?: string }[];
}

/** Format choisi à l'achat : pack numérique, fiches numériques à l'unité, ou fiches papier (numérique offert). */
export type PackFormat = "pdf" | "fiches" | "papier" | "revision" | "complet";

/** Formats expédiés (adresse, transporteur, « À expédier » dans /admin). Tous incluent la version numérique. */
export type PhysicalFormat = "papier" | "revision" | "complet";
export const isPhysical = (f: PackFormat | string | null | undefined): f is PhysicalFormat => f === "papier" || f === "revision" || f === "complet";

/** Nom affiché de chaque format (admin, emails, Stripe). */
export const FORMAT_LABEL: Record<PackFormat, string> = {
  pdf: "Numérique",
  fiches: "À l'unité",
  papier: "Fiches de poche",
  revision: "Fiches de révision",
  complet: "Pack complet",
};

/** Vente des fiches numériques à l'unité (la fiche bonus reste réservée au pack). */
export interface UnitSale {
  /** Prix TTC d'une fiche. */
  priceCents: number;
  /** Un PDF par fiche, dans le même ordre que `items`. */
  files: PackFile[];
}

/** Fiches de révision : une fiche A4 par constante, recto à compléter, verso corrigé. */
export interface RevisionEdition {
  priceCents: number;
  specs: string[];
  photos?: { src: string; width: number; height: number; alt: string }[];
  soldOut?: boolean;
}

/** Version papier d'un pack (expédiée, avec le PDF offert). */
export interface PrintEdition {
  /** Prix TTC des fiches papier (frais de port en plus seulement s'ils ne sont pas à 0 dans src/content/shipping.ts). */
  priceCents: number;
  /** Caractéristiques courtes (2 à 4 mots chacune), affichées en pastilles : format, papier, finition… */
  specs: string[];
  /** Photos des fiches papier (dans public/), la première sert de vignette. Uniquement les VRAIES fiches La Petite IDE. */
  photos?: { src: string; width: number; height: number; alt: string }[];
  /** `true` : affiché « Bientôt de retour » et non achetable. */
  soldOut?: boolean;
  /** Nom du format papier sur la carte (défaut : « Fiches de poche »). */
  label?: string;
  /** Explication courte (section « Et en papier ? » de la page de vente). */
  blurb?: string;
  /** Contenu en plus du numérique, affiché sur la carte du format (ex. fiches exclusives au papier). */
  extra?: string;
  /** `true` : les photos papier viennent après le visuel de présentation dans le carrousel. */
  photosAfterCover?: boolean;
}

export interface Pack {
  slug: string;
  name: string;
  /** Titre principal de la page de vente : le bénéfice, pas le nom du produit. */
  headline: string;
  /** Promesse en une ou deux phrases sous le titre. */
  promise: string;
  /** Phrase courte pour la carte de la page « lien en bio ». */
  tagline: string;
  description: string;
  priceCents: number;
  compareAtPriceCents?: number;
  /** Petite étiquette sur la carte de l'accueil (« Le + vendu », « Nouveau »…). */
  badge?: string;
  /** Catégorie (pastilles de filtre de l'accueil), ex. « Constantes », « Soins ». */
  category?: string;
  icon: IconName;
  tone: Tone;
  /** Visuels officiels. Sans visuel, une couverture provisoire est générée. */
  images?: PackImages;
  /** Ce que contient le pack (affiché sur la page de vente). */
  items: PackItem[];
  /** Fiche bonus incluse dans le pack (mise en avant sur la page de liens et la page de vente). */
  bonus?: { title: string; text: string };
  /** 3 points forts courts, affichés sous le titre de la page de vente. */
  highlights: string[];
  /** Fichiers livrés après paiement (aussi offerts avec la version papier). */
  files: PackFile[];
  /** Version papier. Sans ce champ, le pack n'existe qu'en PDF. */
  print?: PrintEdition;
  /** Fiches de révision A4 (recto à trous, verso corrigé), expédiées, numérique offert. */
  revision?: RevisionEdition;
  /** Pack complet : numérique + fiches de poche + fiches de révision, expédié. Vendu seulement si poche et révision le sont. */
  bundle?: { priceCents: number; photo?: { src: string; width: number; height: number; alt: string } };
  /** Vente à l'unité. Sans ce champ, le pack ne se vend qu'en entier. */
  unit?: UnitSale;
  /**
   * Aperçus des fiches affichés sur la page de vente (dans public/), même ordre que `items`, puis la fiche bonus.
   * ⚠️ Images FLOUTÉES dans le fichier lui-même (jamais la fiche complète en clair).
   */
  previews?: { src: string; width: number; height: number }[];
  /** Image de la carte « Version numérique » (une fiche sur un téléphone, floutée). Sinon : le visuel du pack. */
  digitalImage?: { src: string; width: number; height: number; alt: string };
  /**
   * Version « images » (une image PNG/JPG par fiche, pratique sur téléphone), livrée avec le PDF.
   * Affichées sur la page /mes-fiches ; une image absente du bucket R2 est simplement masquée.
   */
  imageFiles?: PackFile[];
  /** Caractéristiques affichées (pages, format…). Laisser vide si inconnu. */
  pageCount?: number;
  /** Mot pour compter les fiches [singulier, pluriel] (défaut : fiche, fiches). */
  countWord?: [string, string];
  /** Statut : seuls les packs "published" sont visibles et achetables. */
  status: "published" | "draft";
}

/** Fiches du pack Constantes : nom de fichier et titre (même ordre que `items`). */
const CONSTANTES_FICHES = [
  ["01-frequence-cardiaque", "Fréquence cardiaque"],
  ["02-frequence-respiratoire", "Fréquence respiratoire"],
  ["03-temperature", "Température"],
  ["04-tension-arterielle", "Tension artérielle"],
  ["05-glycemie", "Glycémie"],
  ["06-saturation", "Saturation (SpO2)"],
  ["07-diurese", "Diurèse"],
];

export const packs: Pack[] = [
  {
    slug: "pack-des-constantes",
    name: "Les constantes",
    // ⚠️ Catégorie et étiquette provisoires, à valider par La Petite IDE.
    category: "Constantes",
    badge: "Le + vendu",
    headline: "Les constantes à mémoriser en 1 clin d'œil 👁️",
    promise: "7 fiches mémo ultra-visuelles + 1 fiche bonus, pour réviser l'essentiel sans rien de superflu.",
    tagline: "Des supports adaptés pour réviser les paramètres vitaux.",
    bonus: {
      title: "Fiche spéciale « La Petite IDE »",
      text: "Introuvable ailleurs : des astuces d'étudiants pour mémoriser durablement les valeurs et les retrouver facilement.",
    },
    description:
      "Un mémo clair et synthétique pour chaque paramètre vital : valeurs normales, technique de mesure et signes d'alerte. Conçu pour réviser vite et bien, sur téléphone ou imprimé.",
    priceCents: 199,
    icon: "heart",
    tone: "pink",
    images: {
      card: "/img/packs/numerique-telephone.webp",
      bio: "/img/packs/constantes-fiches-bio.webp",
      sale: "/img/packs/pack-constantes-v3-detail.webp",
      saleSize: [1100, 1100],
      og: "/img/packs/pack-constantes-v2-og.jpg",
      gallery: [
        {
          src: "/img/packs/pack-constantes-apercu-pdf.webp",
          width: 1100,
          height: 733,
          alt: "Aperçu flouté des fiches du pack Constantes",
          label: "Aperçu des fiches numériques.",
        },
      ],
      alt: "Les constantes — 8 fiches : fréquence cardiaque, fréquence respiratoire, température, tension artérielle, glycémie, saturation (SpO2), diurèse et une fiche bonus pour mieux apprendre",
    },
    // Liste des fiches (non affichée sur le site : le visuel détaillé la présente).
    items: [
      { title: "Fréquence cardiaque", icon: "heart", description: "Normes et alertes" },
      { title: "Fréquence respiratoire", icon: "lungs", description: "Compter, observer" },
      { title: "Température", icon: "thermo", description: "Fièvre, hypothermie" },
      { title: "Tension artérielle", icon: "gauge", description: "Mesure et repères" },
      { title: "Glycémie", icon: "drop", description: "Hypo, hyper" },
      { title: "Saturation (SpO2)", icon: "lungs", description: "Valeurs et limites" },
      { title: "Diurèse", icon: "note", description: "Volumes à connaître" },
    ],
    highlights: [
      "Valeurs normales et signes d'alerte",
      "Une fiche par constante",
      "Couleurs et repères visuels",
    ],
    files: [
      {
        key: "pack-des-constantes/pack-des-constantes.pdf",
        downloadName: "La-Petite-IDE-Pack-Memos-Constantes.pdf",
        label: "Les constantes (PDF)",
      },
    ],
    // ⚠️ Prix et caractéristiques PROVISOIRES, à valider par La Petite IDE.
    print: {
      // Prix unique, livraison offerte (voir src/content/shipping.ts).
      priceCents: 799,
      specs: ["Format de poche", "Plastifiées", "Carton épais"],
      // Fiches en plus du numérique (pas encore dans le PDF).
      extra: "+ 4 fiches : PAM, taille, poids et IMC",
      blurb:
        "Les fiches en petit format, plastifiées et réunies sur un anneau, avec 4 fiches en plus pour conclure les constantes : la pression artérielle moyenne (PAM), la taille, le poids et l'IMC. À glisser dans ta blouse pour les avoir sous la main en stage.",
      // Vraies photos des fiches papier (carrousel de la page de vente, quand la version papier est en vente).
      photos: [
         { src: "/img/packs/papier-poche.webp", width: 1200, height: 1200, alt: "Les fiches papier sur leur anneau, dans la poche d'une tenue d'infirmière" },
        //{ src: "/img/packs/papier-glycemie.webp", width: 1200, height: 1200, alt: "Les fiches papier empilées sur leur anneau, fiche Glycémie devant" },
        //{ src: "/img/packs/papier-eventail.webp", width: 1200, height: 1200, alt: "Les fiches papier du pack Constantes en éventail sur leur anneau" },
      ],
    },
    // Fiches de révision A4 (activables dans /admin › Réglages).
    revision: {
      priceCents: 999,
      specs: ["Format A4", "Carton plastifié", "Recto à compléter, verso corrigé"],
      photos: [{ src: "/img/packs/revision-saturation.webp", width: 1200, height: 1200, alt: "Fiche de révision Saturation en oxygène, complétée au feutre effaçable" }],
    },
    // Pack complet : numérique + poche + révision (vendu quand les deux formats papier sont activés).
    bundle: { priceCents: 1499, photo: { src: "/img/packs/pack-complet.webp", width: 1200, height: 1200, alt: "Fiche de révision A4 et fiches de poche du pack Constantes" } },
    // Fichiers à déposer dans le bucket R2 « la-petite-ide-pdfs », sous ces clés exactes.
    // Une image par fiche (même ordre que `items`, puis la fiche bonus).
    imageFiles: [...CONSTANTES_FICHES, ["08-fiche-bonus", "Fiche bonus"]].map(([name, label]) => ({
      key: `pack-des-constantes/images/${name}.png`,
      downloadName: `La-Petite-IDE-Constantes-${name}.png`,
      label,
    })),
    // Aperçus des fiches sur la page de vente (floutés sous le bandeau titre ; fiche bonus entièrement floutée).
    digitalImage: { src: "/img/packs/numerique-telephone.webp", width: 800, height: 800, alt: "Une fiche du pack affichée sur un téléphone" },
    previews: [...CONSTANTES_FICHES.map(([name]) => ({ src: `/img/packs/apercus/${name}.webp`, width: 720, height: 1019 })), { src: "/img/packs/apercus/08-fiche-bonus.webp", width: 720, height: 729 }],
    // Vente à l'unité (activable dans /admin › Réglages).
    unit: {
      priceCents: 99,
      files: CONSTANTES_FICHES.map(([name, label]) => ({
        key: `pack-des-constantes/fiches/${name}.pdf`,
        downloadName: `La-Petite-IDE-Constantes-${name}.pdf`,
        label,
      })),
    },
    status: "published",
  },
  {
    slug: "abreviations-medicales",
    name: "Les abréviations médicales",
    category: "Vocabulaire",
    badge: "Nouveau",
    headline: "Toutes les abréviations médicales, enfin claires 🩺",
    promise: "Plus de 400 abréviations classées par spécialité, pour lire les transmissions et les dossiers sans bloquer.",
    tagline: "Plus de 400 abréviations classées par spécialité.",
    description:
      "Les abréviations médicales indispensables en stage, classées par spécialité : constantes, biologie, cardiologie, pneumologie, neurologie, urgences, organisation hospitalière…",
    priceCents: 199,
    icon: "book",
    tone: "blue",
    countWord: ["page", "pages"],
    images: {
      card: "/img/packs/abreviations/numerique-telephone.webp",
      bio: "/img/packs/abreviations/fiches-bio.webp",
      sale: "/img/packs/abreviations/eventail.webp",
      saleSize: [1200, 1200],
      gallery: [
        {
          src: "/img/packs/abreviations/eventail.webp",
          width: 1200,
          height: 1200,
          alt: "Les pages des abréviations médicales en éventail (définitions floutées)",
          label: "Aperçu des pages",
        },
      ],
      alt: "Les abréviations médicales — 11 pages d'abréviations classées par spécialité",
    },
    // Une entrée par page (titres des aperçus de la page de vente).
    items: [
      { title: "Constantes, soins et biologie", icon: "gauge", description: "" },
      { title: "Biologie et examens", icon: "drop", description: "" },
      { title: "Examens et cardiologie", icon: "heart", description: "" },
      { title: "Pneumologie et neurologie", icon: "lungs", description: "" },
      { title: "Gastro, néphro, endocrino", icon: "note", description: "" },
      { title: "Infectiologie et hématologie", icon: "syringe", description: "" },
      { title: "Gynéco-obstétrique et pédiatrie", icon: "heart", description: "" },
      { title: "Chirurgie, anesthésie, psychiatrie", icon: "note", description: "" },
      { title: "Rhumato, oncologie, dermato", icon: "note", description: "" },
      { title: "Urgences, réa et organisation", icon: "heart", description: "" },
      { title: "Organisation et transmissions", icon: "book", description: "" },
    ],
    highlights: ["Plus de 400 abréviations", "Classées par spécialité", "Pour tes stages et tes transmissions"],
    files: [
      {
        key: "abreviations-medicales/abreviations-medicales.pdf",
        downloadName: "La-Petite-IDE-Abreviations-medicales.pdf",
        label: "Les abréviations médicales (PDF)",
      },
    ],
    // Version papier A5 (activable dans /admin › Réglages).
    print: {
      priceCents: 699,
      label: "Version papier A5",
      photosAfterCover: true,
      photos: [
        { src: "/img/packs/abreviations/papier-1.webp", width: 1200, height: 1200, alt: "Visuel de la fiche A5 plastifiée des abréviations médicales" },
        { src: "/img/packs/abreviations/papier-2.webp", width: 1200, height: 1200, alt: "Visuel des fiches A5 plastifiées des abréviations médicales" },
      ],
      specs: ["Format A5", "Plastifiée", "Cartonnée"],
      blurb: "Toutes les abréviations en format A5, cartonné et plastifié : solide, à garder dans ton sac de stage ou à afficher.",
    },
    imageFiles: Array.from({ length: 11 }, (_, i) => {
      const n = String(i + 1).padStart(2, "0");
      return { key: `abreviations-medicales/images/${n}.png`, downloadName: `La-Petite-IDE-Abreviations-${n}.png`, label: `Page ${i + 1}` };
    }),
    digitalImage: { src: "/img/packs/abreviations/numerique-telephone.webp", width: 800, height: 800, alt: "Une page des abréviations sur un téléphone" },
    previews: Array.from({ length: 11 }, (_, i) => ({ src: `/img/packs/abreviations/apercu-${String(i + 1).padStart(2, "0")}.webp`, width: 720, height: 1018 })),
    status: "published",
  },
  {
    slug: "brulures",
    name: "Les brûlures",
    category: "Soins",
    badge: "Nouveau",
    headline: "Les brûlures, du 1er au 3e degré 🔥",
    promise: "Reconnaître chaque degré, savoir quoi faire et quand s'inquiéter : l'essentiel en 3 fiches claires.",
    tagline: "Reconnaître les 3 degrés et les bons gestes.",
    description:
      "3 fiches sur les brûlures du 1er, 2e et 3e degré : définition, signes, évolution, premiers gestes, avis médical et prise en charge.",
    priceCents: 199,
    icon: "thermo",
    tone: "pink",
    images: {
      card: "/img/packs/brulures/numerique-telephone.webp",
      bio: "/img/packs/brulures/bio.webp",
      sale: "/img/packs/brulures/eventail.webp",
      saleSize: [1200, 1200],
      gallery: [
        {
          src: "/img/packs/brulures/eventail.webp",
          width: 1200,
          height: 1200,
          alt: "Les 3 fiches sur les brûlures en éventail (contenu flouté)",
          label: "Aperçu des fiches",
        },
      ],
      alt: "Les brûlures — 3 fiches : 1er, 2e et 3e degré",
    },
    items: [
      { title: "Brûlure du 1er degré", icon: "thermo", description: "" },
      { title: "Brûlure du 2e degré", icon: "drop", description: "" },
      { title: "Brûlure du 3e degré", icon: "heart", description: "" },
    ],
    highlights: ["Les 3 degrés de brûlure", "Signes, gestes et prise en charge", "Pour tes stages et tes partiels"],
    files: [
      {
        key: "brulures/les-brulures.pdf",
        downloadName: "La-Petite-IDE-Les-brulures.pdf",
        label: "Les brûlures (PDF)",
      },
    ],
    imageFiles: Array.from({ length: 3 }, (_, i) => {
      const n = String(i + 1).padStart(2, "0");
      return { key: `brulures/images/${n}.png`, downloadName: `La-Petite-IDE-Brulures-${n}.png`, label: `Fiche ${i + 1}` };
    }),
    // Fiches de poche (activables dans /admin › Réglages ; prix modifiable dans Réglages › Prix).
    print: {
      priceCents: 499,
      specs: ["Format de poche", "Plastifiées", "Carton épais"],
      photos: [{ src: "/img/packs/brulures/papier-poche-2.webp", width: 1086, height: 1086, alt: "Les 3 fiches Brûlures sur leur anneau, dans la poche d'une tenue d'infirmière" }],
      blurb: "Les 3 fiches en format de poche, plastifiées et sur anneau : à glisser dans ta tenue pour les avoir toujours sur toi en stage.",
    },
    digitalImage: { src: "/img/packs/brulures/numerique-telephone.webp", width: 800, height: 800, alt: "Une fiche sur les brûlures affichée sur un téléphone" },
    previews: Array.from({ length: 3 }, (_, i) => ({ src: `/img/packs/brulures/apercu-${String(i + 1).padStart(2, "0")}.webp`, width: 720, height: 1022 })),
    status: "published",
  },
];

/** Tous les fichiers privés (R2) d'un pack : PDF, images, fiches à l'unité. */
export const packFiles = (pack: Pack): PackFile[] => [
  ...pack.files,
  ...(pack.imageFiles ?? []),
  ...(pack.unit?.files ?? []),
];

export const publishedPacks = () => packs.filter((p) => p.status === "published");
export const getPack = (slug: string) => publishedPacks().find((p) => p.slug === slug);

/** Prix TTC d'un format (hors frais de port pour le papier ; prix d'UNE fiche pour l'unité). */
export const formatPriceCents = (pack: Pack, format: PackFormat) =>
  format === "papier" && pack.print
    ? pack.print.priceCents
    : format === "revision" && pack.revision
      ? pack.revision.priceCents
      : format === "complet" && pack.bundle
        ? pack.bundle.priceCents
        : format === "fiches" && pack.unit
          ? pack.unit.priceCents
          : pack.priceCents;

/** Le format papier est-il achetable pour ce pack ? */
export const canBuyPrint = (pack: Pack) => Boolean(pack.print && !pack.print.soldOut);

export const parseFormat = (v: unknown): PackFormat =>
  v === "papier" || v === "fiches" || v === "revision" || v === "complet" ? v : "pdf";

/** Ce format est-il achetable en ce moment pour ce pack (après les réglages) ? */
export function canBuyFormat(pack: Pack, format: PackFormat): boolean {
  if (format === "papier") return canBuyPrint(pack);
  if (format === "revision") return Boolean(pack.revision && !pack.revision.soldOut);
  if (format === "complet") return Boolean(pack.bundle && canBuyPrint(pack) && pack.revision && !pack.revision.soldOut);
  if (format === "fiches") return Boolean(pack.unit);
  return true;
}

/**
 * Fiches choisies (indices dans `items`), à partir de « 0,2,5 » ou d'un tableau.
 * Renvoie null si la sélection est vide ou invalide.
 */
export function parseFiches(pack: Pack, v: unknown): number[] | null {
  const raw = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
  const ids = [...new Set(raw.map((x) => Number(x)))].sort((a, b) => a - b);
  if (!ids.length || !pack.unit) return null;
  return ids.every((i) => Number.isInteger(i) && i >= 0 && i < pack.items.length && i < pack.unit!.files.length) ? ids : null;
}
