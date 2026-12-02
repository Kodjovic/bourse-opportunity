import Link from "next/link";

/**
 * État vide de la rubrique Formations.
 *
 * Volontairement public et rassurant : on n'expose ni erreur technique ni
 * nombre de lignes du fichier JSON. Réutilisé par la page liste et par la
 * liste filtrable (quand aucun résultat ne correspond).
 */
export function EtatVideFormations() {
  return (
    <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/70 px-6 py-16 text-center">
      <span aria-hidden className="text-5xl">
        🎓
      </span>
      <h2 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
        Aucune formation disponible pour le moment
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
        Les formations vérifiées seront publiées ici dès leur mise en ligne. En
        attendant, parcours les bourses d&apos;études sélectionnées par
        Afrik&apos;Ose.
      </p>
      <Link
        href="/bourses"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-orange-500"
      >
        Découvrir les bourses <span aria-hidden>→</span>
      </Link>
    </div>
  );
}
