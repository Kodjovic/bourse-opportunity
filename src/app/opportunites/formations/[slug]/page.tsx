import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";

import { Breadcrumb } from "@/components/Breadcrumb";
import { getAllSlugsFormations, getFormationBySlug } from "@/lib/formations";
import {
  coutAffichage,
  deadlineAffichage,
  estGratuite,
  formatAffichage,
} from "@/lib/formationsAffichage";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { capitalize, computerCountdown } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
};

/** Une fiche par formation publiée : tout le catalogue est prérendu (SSG). */
export async function generateStaticParams() {
  const slugs = await getAllSlugsFormations();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const formation = await getFormationBySlug(slug);

  if (!formation) {
    return {
      title: "Formation introuvable",
      robots: { index: false, follow: false },
    };
  }

  const titre = formation.titre ?? "Formation";
  const description =
    formation.description_courte ??
    `Formation${
      formation.organisation ? ` proposée par ${formation.organisation}` : ""
    } : format, coût, conditions et date limite sur ${SITE_NAME}.`;

  return {
    title: `${titre} — Opportunités`,
    description,
    alternates: { canonical: `/opportunites/formations/${formation.slug}` },
    openGraph: {
      title: `${titre} | ${SITE_NAME}`,
      description,
      type: "article",
    },
  };
}

export default async function PageFormation({ params }: Props) {
  const { slug } = await params;
  const formation = await getFormationBySlug(slug);

  if (!formation) notFound();

  const titre = formation.titre ?? "Formation";
  const format = formatAffichage(formation);
  const gratuite = estGratuite(formation);
  const countdown = computerCountdown(formation.deadline);
  const lienCandidature = formation.lien_candidature ?? formation.source_url;

  // On n'affiche que les informations réellement renseignées : pas de
  // « Non précisé » à répétition sur une fiche presque complète.
  const infos: { label: string; valeur: string }[] = [
    format ? { label: "Format", valeur: format } : null,
    formation.niveau_requis
      ? { label: "Niveau requis", valeur: formation.niveau_requis }
      : null,
    formation.domaines.length > 0
      ? {
          label: "Domaines",
          valeur: formation.domaines.map((domaine) => capitalize(domaine)).join(", "),
        }
      : null,
    formation.langue
      ? { label: "Langue", valeur: capitalize(formation.langue) }
      : null,
    formation.pays ? { label: "Pays", valeur: formation.pays } : null,
    !gratuite && formation.cout != null
      ? { label: "Coût", valeur: coutAffichage(formation) }
      : null,
    { label: "Date limite", valeur: deadlineAffichage(formation) },
  ].filter((info): info is { label: string; valeur: string } => info !== null);

  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: titre,
    description:
      formation.description_courte ?? formation.description ?? undefined,
    url: `${SITE_URL}/opportunites/formations/${formation.slug}`,
    inLanguage: formation.langue ?? undefined,
    educationalLevel: formation.niveau_requis ?? undefined,
    about: formation.domaines.length > 0 ? formation.domaines : undefined,
    provider: formation.organisation
      ? { "@type": "Organization", name: formation.organisation }
      : undefined,
    offers: {
      "@type": "Offer",
      price: formation.cout ?? (gratuite ? 0 : undefined),
      priceCurrency: formation.devise ?? undefined,
      url: lienCandidature ?? undefined,
    },
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Breadcrumb
        entries={[
          { label: "Accueil", href: "/" },
          { label: "Opportunités", href: "/opportunites" },
          { label: "Formations", href: "/opportunites/formations" },
          { label: titre },
        ]}
      />

      <header className="mt-6 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          {gratuite ? (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">
              Gratuit
            </span>
          ) : (
            <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-orange-900">
              {coutAffichage(formation)}
            </span>
          )}
          {format && (
            <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-700">
              {format}
            </span>
          )}
          {formation.langue && (
            <span className="rounded-full border border-stone-200 px-3 py-1 text-sm text-stone-600">
              {capitalize(formation.langue)}
            </span>
          )}
        </div>

        {formation.organisation && (
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">
            {formation.organisation}
          </p>
        )}
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          {titre}
        </h1>
        {formation.description_courte && (
          <p className="mt-4 text-lg leading-relaxed text-stone-600">
            {formation.description_courte}
          </p>
        )}
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          {infos.length > 0 && (
            <section
              aria-labelledby="infos-formation"
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <h2
                id="infos-formation"
                className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500"
              >
                Informations clés
              </h2>
              <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {infos.map((info) => (
                  <div key={info.label}>
                    <dt className="text-xs uppercase tracking-widest text-stone-400">
                      {info.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-stone-900">
                      {info.valeur}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section className="mt-10">
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Présentation
            </h2>
            <div className="mt-1 h-px w-12 bg-stone-300" />
            <div className="markdown-content mt-6 max-w-none leading-relaxed text-stone-700">
              {formation.description ? (
                <ReactMarkdown
                  components={{
                    h1: () => null,
                    h2: ({ node, ...props }) => (
                      <h2
                        className="mb-4 mt-8 border-b border-stone-100 pb-2 text-2xl font-bold text-stone-900"
                        {...props}
                      />
                    ),
                    h3: ({ node, ...props }) => (
                      <h3
                        className="mb-3 mt-6 text-xl font-bold text-stone-900"
                        {...props}
                      />
                    ),
                    p: ({ node, ...props }) => (
                      <p
                        className="mb-4 leading-relaxed text-stone-700"
                        {...props}
                      />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul
                        className="mb-6 ml-6 list-disc space-y-2 text-stone-700"
                        {...props}
                      />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol
                        className="mb-6 ml-6 list-decimal space-y-2 text-stone-700"
                        {...props}
                      />
                    ),
                    li: ({ node, ...props }) => (
                      <li className="pl-1" {...props} />
                    ),
                    a: ({ node, ...props }) => (
                      <a
                        className="font-medium text-orange-700 hover:underline"
                        {...props}
                      />
                    ),
                    strong: ({ node, ...props }) => (
                      <strong className="font-bold text-stone-900" {...props} />
                    ),
                    hr: () => <hr className="my-10 border-stone-100" />,
                  }}
                >
                  {formation.description}
                </ReactMarkdown>
              ) : (
                <p>
                  La description détaillée de cette formation n&apos;est pas
                  encore disponible. Consulte l&apos;annonce d&apos;origine pour
                  le programme complet et les conditions d&apos;admission.
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
              Date limite
            </h2>
            <p className="mt-2 font-serif text-2xl font-semibold text-stone-900">
              {deadlineAffichage(formation)}
            </p>
            {formation.deadline && (
              <p className="mt-1 text-sm text-stone-500">
                {countdown.passe
                  ? "Candidatures clôturées"
                  : `Il reste ${countdown.affichage} ${countdown.label}`}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-stone-900 p-6 text-white">
            <h2 className="font-serif text-xl font-semibold">Candidater</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-300">
              {lienCandidature
                ? "La candidature se fait directement auprès de l'organisme."
                : "Le lien de candidature n'est pas communiqué pour le moment."}
            </p>
            {lienCandidature && (
              <a
                href={lienCandidature}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
              >
                Accéder à la candidature <span aria-hidden>↗</span>
              </a>
            )}
            {formation.source_url &&
              formation.lien_candidature &&
              formation.source_url !== formation.lien_candidature && (
                <a
                  href={formation.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex text-xs font-medium text-stone-300 underline hover:text-white"
                >
                  Voir l&apos;annonce d&apos;origine
                </a>
              )}
            <p className="mt-4 text-xs leading-relaxed text-stone-400">
              Vérifie toujours les conditions sur le site officiel avant de
              postuler.
            </p>
          </div>

          <Link
            href="/opportunites/formations"
            className="inline-flex text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            ← Toutes les formations
          </Link>
        </aside>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees) }}
      />
    </main>
  );
}
