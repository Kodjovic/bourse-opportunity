/**
 * Chargement des formations depuis `site/data/formations.json`.
 *
 * ⚠️ Ce module lit le disque (`node:fs`) : il ne doit être importé que par des
 * Server Components / modules serveur. Les helpers d'affichage réutilisés côté
 * client vivent dans `lib/formationsAffichage.ts`.
 *
 * Le fichier JSON est la seule source de vérité. Tant qu'il contient `[]`, les
 * pages affichent leur état vide — aucune donnée de démonstration n'est
 * inventée.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

import type { Formation } from "@/types/formation";

const CHEMIN_DATA = path.join(process.cwd(), "data", "formations.json");
const FORMAT_DEADLINE = /^\d{4}-\d{2}-\d{2}$/;

function texte(valeur: unknown): string | null {
  if (typeof valeur !== "string") return null;
  const propre = valeur.trim();
  return propre.length > 0 ? propre : null;
}

function nombre(valeur: unknown): number | null {
  if (typeof valeur === "number") {
    return Number.isFinite(valeur) ? valeur : null;
  }
  if (typeof valeur === "string" && valeur.trim() !== "") {
    const converti = Number(valeur.replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(converti) ? converti : null;
  }
  return null;
}

function booleen(valeur: unknown): boolean | null {
  if (typeof valeur === "boolean") return valeur;
  if (typeof valeur === "string") {
    const normalise = valeur.trim().toLowerCase();
    if (["true", "oui", "yes", "1"].includes(normalise)) return true;
    if (["false", "non", "no", "0"].includes(normalise)) return false;
  }
  return null;
}

function listeTextes(valeur: unknown): string[] {
  if (!Array.isArray(valeur)) return [];
  const valeurs = valeur
    .map(texte)
    .filter((element): element is string => element !== null);
  return Array.from(new Set(valeurs));
}

function dateValide(valeur: unknown): string | null {
  const brut = texte(valeur);
  if (!brut) return null;
  if (!FORMAT_DEADLINE.test(brut)) return null;
  return Number.isNaN(new Date(brut).getTime()) ? null : brut;
}

/**
 * Normalise une entrée du JSON : la couche d'extraction (Phase 2) produit des
 * données irrégulières, on garantit donc un objet exploitable — ou `null` pour
 * une entrée inutilisable. Le `slug` est indispensable : c'est la route de la
 * fiche.
 */
function normaliser(entree: unknown): Formation | null {
  if (!entree || typeof entree !== "object") return null;
  const brut = entree as Record<string, unknown>;
  const slug = texte(brut.slug);
  if (!slug) return null;

  return {
    slug,
    titre: texte(brut.titre),
    organisation: texte(brut.organisation),
    description_courte: texte(brut.description_courte),
    description: texte(brut.description),
    format: texte(brut.format),
    niveau_requis: texte(brut.niveau_requis),
    domaines: listeTextes(brut.domaines),
    langue: texte(brut.langue),
    cout: nombre(brut.cout),
    devise: texte(brut.devise),
    est_gratuit: booleen(brut.est_gratuit),
    deadline: dateValide(brut.deadline),
    deadline_texte: texte(brut.deadline_texte),
    pays: texte(brut.pays),
    lien_candidature: texte(brut.lien_candidature),
    source_url: texte(brut.source_url),
    extrait_le: texte(brut.extrait_le),
  };
}

/** Tri : échéance la plus proche d'abord, formations sans date à la fin. */
export function trierParDeadline(formations: Formation[]): Formation[] {
  return [...formations].sort((a, b) => {
    const dateA = a.deadline ?? "9999-12-31";
    const dateB = b.deadline ?? "9999-12-31";
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    return (a.titre ?? a.slug).localeCompare(b.titre ?? b.slug, "fr");
  });
}

/**
 * Toutes les formations publiées, triées.
 * Retourne `[]` si le fichier est absent, vide ou illisible : les pages
 * basculent alors sur leur état vide au lieu de renvoyer une erreur 500.
 */
export async function getAllFormations(): Promise<Formation[]> {
  try {
    const contenu = await fs.readFile(CHEMIN_DATA, "utf-8");
    const brut: unknown = JSON.parse(contenu);

    if (!Array.isArray(brut)) {
      console.warn(
        "[formations] data/formations.json doit contenir un tableau — fichier ignoré."
      );
      return [];
    }

    const formations = brut
      .map(normaliser)
      .filter((formation): formation is Formation => formation !== null);

    return trierParDeadline(formations);
  } catch (erreur) {
    if ((erreur as { code?: string } | null)?.code === "ENOENT") {
      console.warn(
        "[formations] data/formations.json introuvable — aucune formation chargée."
      );
    } else {
      console.warn("[formations] lecture impossible, liste vide :", erreur);
    }
    return [];
  }
}

/** Fiche complète, ou `null` (→ `notFound()` dans la page). */
export async function getFormationBySlug(
  slug: string
): Promise<Formation | null> {
  const formations = await getAllFormations();
  return formations.find((formation) => formation.slug === slug) ?? null;
}

/** Slugs à prérendre par `generateStaticParams`. */
export async function getAllSlugsFormations(): Promise<string[]> {
  const formations = await getAllFormations();
  return formations.map((formation) => formation.slug);
}
