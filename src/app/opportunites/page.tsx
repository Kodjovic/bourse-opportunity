import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/Breadcrumb";
import { getAllFormations } from "@/lib/formations";

export const metadata: Metadata = {
  title: "Opportunités — formations, emplois et stages",
  description:
    "Le point d'entrée des opportunités repérées par Afrik'Ose : formations ouvertes aux étudiants et jeunes professionnels africains.",
  alternates: { canonical: "/opportunites" },
};

/**
 * Hub de la rubrique Opportunités.
 *
 * Phase 1 : seule la catégorie « Formations » est ouverte. Les autres
 * rubriques (Emplois, Stages) n'apparaissent pas tant que leurs pages
 * n'existent pas — la règle « aucun lien mort » de `lib/navigation.ts`
 * s'applique aussi ici.
 */
export default async function PageOpportunites() {
  const formations = await getAllFormations();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb
        entries={[{ label: "Accueil", href: "/" }, { label: "Opportunités" }]}
      />

      <header className="mt-6 max-w-3xl">
        <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          Opportunités
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          Les programmes repérés et vérifiés par Afrik&apos;Ose pour les
          étudiants et jeunes professionnels africains. Chaque fiche précise le
          format, le niveau requis, le coût et la date limite.
        </p>
      </header>

      <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/opportunites/formations"
          className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-gradient-to-br from-orange-50 to-amber-100/50 p-6 transition hover:border-stone-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">
              Catégorie
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-stone-900">
              Formations
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Programmes en ligne, en présentiel ou hybrides : domaine, niveau
              requis, langue, coût et date limite.
            </p>
          </div>
          <div className="mt-6 flex items-baseline justify-between text-sm">
            <span className="text-stone-500">
              {formations.length > 0
                ? `${formations.length} formation${formations.length > 1 ? "s" : ""}`
                : "Aucune formation publiée"}
            </span>
            <span className="font-medium text-orange-700 group-hover:underline">
              Explorer →
            </span>
          </div>
        </Link>
      </section>
    </main>
  );
}
