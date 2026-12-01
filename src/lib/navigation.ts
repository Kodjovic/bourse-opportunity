/**
 * Structure du menu principal — source unique de vérité.
 *
 * Ce module ne contient que des données et des helpers purs (aucun hook,
 * aucun JSX). Il est donc importable aussi bien par les composants client
 * (`Header`, menus) que par les composants serveur (`Footer` demain), sans
 * embarquer de JavaScript interactif supplémentaire.
 *
 * ⚠️ Règle : n'ajouter ici que des routes qui existent réellement dans
 * `src/app`, afin qu'aucun lien du menu principal ne mène à une 404.
 */

/**
 * Le module « Opportunités » n'est pas encore développé : la section entière
 * est retirée du menu tant que la route `/opportunites` n'existe pas.
 *
 * → Passer à `true` le jour du lancement (après création de `/opportunites`,
 *   `/opportunites/emplois`, `/opportunites/stages`, `/opportunites/formations`).
 */
export const OPPORTUNITES_ACTIVES = false;

/**
 * Les pages d'index `/bourses/niveau` et `/bourses/pays` n'existent pas encore
 * (seules les pages dynamiques `/bourses/niveau/[niveau]` et
 * `/bourses/pays/[pays]` sont en place). Les deux liens restent donc masqués
 * pour éviter une 404.
 *
 * → Passer à `true` après création des deux pages d'index.
 */
export const NIVEAUX_INDEX_DISPONIBLE = false;
export const PAYS_INDEX_DISPONIBLE = false;

/**
 * Aucune page hub `/ressources` pour l'instant : la catégorie n'est donc pas
 * cliquable (le libellé sert uniquement à déplier la liste).
 *
 * → Renseigner `"/ressources"` après création de la page hub.
 */
export const RESSOURCES_HUB: string | null = null;

export type NavLien = {
  label: string;
  href: string;
  /** Précision affichée sous le libellé dans les menus déroulants. */
  description?: string;
};

export type NavColonne = {
  /** Titre de groupe affiché au-dessus des liens (optionnel). */
  titre?: string;
  liens: NavLien[];
};

export type NavSection = {
  /** Identifiant stable utilisé pour `aria-controls` / `aria-expanded`. */
  id: string;
  label: string;
  /** Page d'accueil de la catégorie — `null` = libellé non cliquable. */
  href: string | null;
  colonnes: NavColonne[];
};

/**
 * Colonne « Parcourir » : construite uniquement avec les facettes dont la page
 * d'index existe réellement (cf. `NIVEAUX_INDEX_DISPONIBLE` / `PAYS_INDEX_DISPONIBLE`).
 */
function colonnesParcourir(): NavColonne[] {
  const liens: NavLien[] = [];

  if (NIVEAUX_INDEX_DISPONIBLE) {
    liens.push({
      label: "Par niveau d'études",
      href: "/bourses/niveau",
      description: "Licence, master, doctorat…",
    });
  }

  if (PAYS_INDEX_DISPONIBLE) {
    liens.push({
      label: "Par pays",
      href: "/bourses/pays",
      description: "Destination d'études éligible",
    });
  }

  return liens.length > 0 ? [{ titre: "Parcourir", liens }] : [];
}

const SECTION_BOURSES: NavSection = {
  id: "bourses",
  label: "Bourses",
  href: "/bourses",
  colonnes: [
    {
      titre: "Explorer",
      liens: [
        {
          label: "Toutes les bourses",
          href: "/bourses",
          description: "Le catalogue complet",
        },
        {
          label: "Bourses ouvertes",
          href: "/bourses/ouvertes",
          description: "Candidatures en cours",
        },
        {
          label: "Entièrement financées",
          href: "/bourses/entierement-financees",
          description: "100 % des frais couverts",
        },
      ],
    },
    ...colonnesParcourir(),
  ],
};

/**
 * Section prête pour le lancement du module Opportunités.
 * Elle n'apparaît dans `NAV_PRINCIPALE` que si `OPPORTUNITES_ACTIVES` est `true`.
 */
const SECTION_OPPORTUNITES: NavSection = {
  id: "opportunites",
  label: "Opportunités",
  href: "/opportunites",
  colonnes: [
    {
      titre: "Explorer",
      liens: [
        { label: "Toutes les opportunités", href: "/opportunites" },
        { label: "Emplois", href: "/opportunites/emplois" },
        { label: "Stages", href: "/opportunites/stages" },
        { label: "Formations", href: "/opportunites/formations" },
      ],
    },
  ],
};

const SECTION_RESSOURCES: NavSection = {
  id: "ressources",
  label: "Ressources",
  href: RESSOURCES_HUB,
  colonnes: [
    {
      titre: "Ressources",
      liens: [
        {
          label: "Actualités",
          href: "/actualites",
          description: "Annonces et réformes",
        },
        {
          label: "Guides pratiques",
          href: "/guides",
          description: "Préparer sa candidature",
        },
        {
          label: "Épreuves et annales",
          href: "/epreuves",
          description: "Sujets et corrigés",
        },
      ],
    },
  ],
};

/**
 * Menu principal déjà filtré : tout ce qui sort d'ici pointe vers une route
 * existante. Consommé par `DesktopNav`, `MobileNav` (et `Footer` plus tard).
 */
export const NAV_PRINCIPALE: NavSection[] = [
  SECTION_BOURSES,
  ...(OPPORTUNITES_ACTIVES ? [SECTION_OPPORTUNITES] : []),
  SECTION_RESSOURCES,
];

/** Lien discret « À propos » (déjà présent dans le Footer, conservé ici). */
export const LIEN_A_PROPOS: NavLien = { label: "À propos", href: "/a-propos" };

/** Identifiant DOM du panneau d'une section (cible de `aria-controls`). */
export function idPanneau(idSection: string): string {
  return `nav-panneau-${idSection}`;
}

/** Identifiant DOM du déclencheur d'une section (cible du retour de focus). */
export function idDeclencheur(idSection: string): string {
  return `nav-declencheur-${idSection}`;
}

/** Vrai si `pathname` correspond à `href` ou à une de ses sous-pages. */
export function estCheminActif(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
