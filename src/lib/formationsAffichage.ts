/**
 * Helpers d'affichage des formations — partagés Server/Client.
 *
 * Aucun import de `node:fs` ici : ce module est embarqué dans le bundle client
 * par `FormationCard` / `ListeFormations` (cf. la règle posée dans
 * `lib/utils.ts`). Le chargement des données reste dans `lib/formations.ts`.
 */

import { capitalize, formaterDate } from "@/lib/utils";
import type { Formation } from "@/types/formation";

type InfosCout = Pick<Formation, "est_gratuit" | "cout" | "devise">;

/**
 * Gratuité : le champ explicite fait foi, sinon un coût à 0 est considéré
 * comme gratuit. Une absence d'information n'est jamais présentée comme
 * gratuite (pas de fausse promesse).
 */
export function estGratuite(formation: InfosCout): boolean {
  return formation.est_gratuit === true || formation.cout === 0;
}

/** « Gratuit », « 25 000 FCFA » ou « Coût non communiqué ». */
export function coutAffichage(formation: InfosCout): string {
  if (estGratuite(formation)) return "Gratuit";
  if (formation.cout != null) {
    const montant = formation.cout.toLocaleString("fr-FR");
    return formation.devise
      ? `${montant} ${formation.devise}`
      : montant;
  }
  return "Coût non communiqué";
}

/** Libellé homogène du format ; `null` quand la source ne le précise pas. */
export function formatAffichage(
  formation: Pick<Formation, "format">
): string | null {
  if (!formation.format) return null;
  const valeur = formation.format.trim().toLowerCase();

  if (
    ["en ligne", "ligne", "online", "à distance", "a distance", "distance"].includes(
      valeur
    )
  ) {
    return "En ligne";
  }
  if (["présentiel", "presentiel", "sur site", "sur place"].includes(valeur)) {
    return "Présentiel";
  }
  if (["hybride", "hybrid", "mixte"].includes(valeur)) {
    return "Hybride";
  }
  return capitalize(formation.format);
}

/** Date limite lisible, avec repli sur le libellé libre de la source. */
export function deadlineAffichage(
  formation: Pick<Formation, "deadline" | "deadline_texte">
): string {
  if (formation.deadline) return formaterDate(formation.deadline);
  return formation.deadline_texte ?? "Non précisée";
}
