import Link from "next/link";

import {
  coutAffichage,
  deadlineAffichage,
  estGratuite,
  formatAffichage,
} from "@/lib/formationsAffichage";
import { capitalize } from "@/lib/utils";
import type { Formation } from "@/types/formation";

/**
 * Carte d'une formation dans les listes et sur le hub.
 * Même langage visuel que `BourseCard` / `GuideCard` (bordure stone, arrondi
 * 2xl, titre en serif).
 */
export function FormationCard({ formation }: { formation: Formation }) {
  const format = formatAffichage(formation);
  const gratuite = estGratuite(formation);

  return (
    <Link
      href={`/opportunites/formations/${formation.slug}`}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-stone-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
    >
      <div className="flex flex-wrap items-center gap-2">
        {gratuite ? (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            Gratuit
          </span>
        ) : (
          <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-900">
            {coutAffichage(formation)}
          </span>
        )}
        {format && (
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
            {format}
          </span>
        )}
      </div>

      <div>
        <h3 className="font-serif text-xl font-semibold leading-tight text-stone-900 transition-colors group-hover:text-orange-700">
          {formation.titre ?? "Formation"}
        </h3>
        {formation.organisation && (
          <p className="mt-1 text-sm text-stone-500">{formation.organisation}</p>
        )}
      </div>

      {formation.description_courte && (
        <p className="text-sm leading-relaxed text-stone-600 line-clamp-3">
          {formation.description_courte}
        </p>
      )}

      {(formation.domaines.length > 0 ||
        formation.langue ||
        formation.niveau_requis) && (
        <div className="flex flex-wrap gap-1.5">
          {formation.domaines.slice(0, 3).map((domaine) => (
            <span
              key={domaine}
              className="rounded-full border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600"
            >
              {capitalize(domaine)}
            </span>
          ))}
          {formation.langue && (
            <span className="rounded-full border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600">
              {capitalize(formation.langue)}
            </span>
          )}
          {formation.niveau_requis && (
            <span className="rounded-full border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600">
              {formation.niveau_requis}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-sm">
        <span className="text-stone-500">
          Clôture : {deadlineAffichage(formation)}
        </span>
        <span className="font-medium text-orange-700 group-hover:underline">
          Voir →
        </span>
      </div>
    </Link>
  );
}
