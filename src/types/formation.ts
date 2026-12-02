/**
 * Type d'une formation du module Opportunités.
 *
 * Nomenclature alignée sur `types/bourse.ts` : snake_case (issu de la couche
 * d'extraction), champs nullables et tableaux toujours présents.
 *
 * Source unique : `site/data/formations.json`, lu par `lib/formations.ts`.
 * Le fichier est vide tant qu'aucune formation n'a été publiée.
 */

export type Formation = {
  /** Identifiant de la fiche, utilisé comme segment d'URL. */
  slug: string;

  titre: string | null;
  organisation: string | null;

  /** Accroche courte affichée sur la carte et dans les métadonnées. */
  description_courte: string | null;
  /** Corps de la fiche — markdown autorisé (même rendu que les guides). */
  description: string | null;

  /** « en ligne » | « présentiel » | « hybride » (libellé libre de la source). */
  format: string | null;
  niveau_requis: string | null;
  domaines: string[];
  langue: string | null;

  cout: number | null;
  devise: string | null;
  est_gratuit: boolean | null;

  /** Date limite au format `YYYY-MM-DD` — `null` si la source est imprécise. */
  deadline: string | null;
  /** Libellé libre de la source (« 15 mars 2026 », « rolling »…). */
  deadline_texte: string | null;

  pays: string | null;
  lien_candidature: string | null;
  source_url: string | null;

  /** Horodatage ISO 8601 de la dernière extraction. */
  extrait_le: string | null;
};
