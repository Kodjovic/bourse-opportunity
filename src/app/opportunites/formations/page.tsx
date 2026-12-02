import type { Metadata } from "next";

import { Breadcrumb } from "@/components/Breadcrumb";
import { EtatVideFormations } from "@/components/formations/EtatVideFormations";
import { ListeFormations } from "@/components/formations/ListeFormations";
import { estGratuite } from "@/lib/formationsAffichage";
import { getAllFormations } from "@/lib/formations";

export const metadata: Metadata = {
  title: "Formations ouvertes — Opportunités",
  description:
    "Formations en ligne, en présentiel ou hybrides ouvertes aux étudiants et jeunes professionnels africains : domaines, niveau requis, langue, coût et date limite.",
  alternates: { canonical: "/opportunites/formations" },
};

export default async function PageFormations() {
  const formations = await getAllFormations();
  const gratuites = formations.filter((formation) =>
    estGratuite(formation)
  ).length;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb
        entries={[
          { label: "Accueil", href: "/" },
          { label: "Opportunités", href: "/opportunites" },
          { label: "Formations" },
        ]}
      />

      <header className="mt-6 max-w-3xl">
        <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          Formations
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          {formations.length > 0
            ? `${formations.length} formation${formations.length > 1 ? "s" : ""} référencée${formations.length > 1 ? "s" : ""}, dont ${gratuites} gratuite${gratuites > 1 ? "s" : ""}. Filtre par format, domaine, langue ou pays.`
            : "Les programmes de formation vérifiés seront publiés ici dès leur mise en ligne."}
        </p>
      </header>

      <section className="mt-10" aria-label="Catalogue des formations">
        {formations.length === 0 ? (
          <EtatVideFormations />
        ) : (
          <ListeFormations formations={formations} />
        )}
      </section>
    </main>
  );
}
