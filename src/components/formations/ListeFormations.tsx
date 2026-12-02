"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

import { EtatVideFormations } from "@/components/formations/EtatVideFormations";
import { FormationCard } from "@/components/formations/FormationCard";
import { estGratuite, formatAffichage } from "@/lib/formationsAffichage";
import type { Formation } from "@/types/formation";

/**
 * Liste filtrable de formations (Client Component).
 *
 * Même approche que `ListeBourses` : rendu au build puis hydratation, donc le
 * HTML complet reste indexable. Les facettes ne sont affichées que si elles
 * ont au moins deux valeurs distinctes (inutile de proposer un filtre qui ne
 * filtre rien).
 */
type Props = {
  formations: Formation[];
};

function valeursUniques(valeurs: string[]): string[] {
  return Array.from(
    new Set(valeurs.map((valeur) => valeur.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "fr"));
}

/**
 * Wrapper exporté : `useSearchParams()` (dans l'inner) exige une frontière
 * <Suspense> pour le prérendu statique sous Next 16.
 */
export function ListeFormations(props: Props) {
  return (
    <Suspense fallback={null}>
      <ListeFormationsInner {...props} />
    </Suspense>
  );
}

function ListeFormationsInner({ formations }: Props) {
  // ?q=... permet de pré-remplir depuis le formulaire de recherche du header
  const searchParams = useSearchParams();
  const requeteInitiale = searchParams?.get("q") ?? "";

  const [recherche, setRecherche] = useState(requeteInitiale);
  const [formatsSelectionnes, setFormatsSelectionnes] = useState<string[]>([]);
  const [domainesSelectionnes, setDomainesSelectionnes] = useState<string[]>([]);
  const [languesSelectionnees, setLanguesSelectionnees] = useState<string[]>([]);
  const [paysSelectionnes, setPaysSelectionnes] = useState<string[]>([]);
  const [niveauxSelectionnes, setNiveauxSelectionnes] = useState<string[]>([]);
  const [gratuitUniquement, setGratuitUniquement] = useState(false);

  // Facettes calculées sur les libellés affichés : deux écritures de « en
  // ligne » ne doivent pas produire deux cases à cocher.
  const formatsDispo = useMemo(
    () =>
      valeursUniques(
        formations.map((formation) => formatAffichage(formation) ?? "")
      ),
    [formations]
  );

  const domainesDispo = useMemo(
    () => valeursUniques(formations.flatMap((formation) => formation.domaines)),
    [formations]
  );

  const languesDispo = useMemo(
    () => valeursUniques(formations.map((formation) => formation.langue ?? "")),
    [formations]
  );

  const paysDispo = useMemo(
    () => valeursUniques(formations.map((formation) => formation.pays ?? "")),
    [formations]
  );

  const niveauxDispo = useMemo(
    () =>
      valeursUniques(
        formations.map((formation) => formation.niveau_requis ?? "")
      ),
    [formations]
  );

  const filtrees = useMemo(() => {
    return formations.filter((formation) => {
      if (recherche.trim()) {
        const requete = recherche.trim().toLowerCase();
        const corpus = [
          formation.titre,
          formation.organisation,
          formation.description_courte,
          formation.description,
          formation.format,
          formation.niveau_requis,
          formation.langue,
          formation.pays,
          ...formation.domaines,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!corpus.includes(requete)) return false;
      }

      if (formatsSelectionnes.length > 0) {
        const format = formatAffichage(formation);
        if (!format || !formatsSelectionnes.includes(format)) return false;
      }

      if (
        domainesSelectionnes.length > 0 &&
        !domainesSelectionnes.some((domaine) =>
          formation.domaines.includes(domaine)
        )
      ) {
        return false;
      }

      if (
        languesSelectionnees.length > 0 &&
        (!formation.langue || !languesSelectionnees.includes(formation.langue))
      ) {
        return false;
      }

      if (
        paysSelectionnes.length > 0 &&
        (!formation.pays || !paysSelectionnes.includes(formation.pays))
      ) {
        return false;
      }

      if (
        niveauxSelectionnes.length > 0 &&
        (!formation.niveau_requis ||
          !niveauxSelectionnes.includes(formation.niveau_requis))
      ) {
        return false;
      }

      if (gratuitUniquement && !estGratuite(formation)) return false;

      return true;
    });
  }, [
    formations,
    recherche,
    formatsSelectionnes,
    domainesSelectionnes,
    languesSelectionnees,
    paysSelectionnes,
    niveauxSelectionnes,
    gratuitUniquement,
  ]);

  const aDesFiltres =
    recherche.trim().length > 0 ||
    gratuitUniquement ||
    formatsSelectionnes.length > 0 ||
    domainesSelectionnes.length > 0 ||
    languesSelectionnees.length > 0 ||
    paysSelectionnes.length > 0 ||
    niveauxSelectionnes.length > 0;

  function reinitialiser() {
    setRecherche("");
    setGratuitUniquement(false);
    setFormatsSelectionnes([]);
    setDomainesSelectionnes([]);
    setLanguesSelectionnees([]);
    setPaysSelectionnes([]);
    setNiveauxSelectionnes([]);
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
      <aside aria-label="Filtres des formations" className="space-y-6">
        <div>
          <label
            htmlFor="recherche-formations"
            className="text-xs font-semibold uppercase tracking-widest text-stone-500"
          >
            Rechercher
          </label>
          <input
            id="recherche-formations"
            type="search"
            value={recherche}
            onChange={(evenement) => setRecherche(evenement.target.value)}
            placeholder="Titre, organisation, domaine…"
            className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-200"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-700 hover:text-stone-900">
          <input
            type="checkbox"
            checked={gratuitUniquement}
            onChange={(evenement) =>
              setGratuitUniquement(evenement.target.checked)
            }
            className="size-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
          />
          Uniquement les formations gratuites
        </label>

        {formatsDispo.length > 1 && (
          <GroupeFiltres
            titre="Format"
            options={formatsDispo}
            valeurs={formatsSelectionnes}
            setValeurs={setFormatsSelectionnes}
            max={4}
          />
        )}

        {domainesDispo.length > 1 && (
          <GroupeFiltres
            titre="Domaine"
            options={domainesDispo}
            valeurs={domainesSelectionnes}
            setValeurs={setDomainesSelectionnes}
            max={8}
          />
        )}

        {languesDispo.length > 1 && (
          <GroupeFiltres
            titre="Langue"
            options={languesDispo}
            valeurs={languesSelectionnees}
            setValeurs={setLanguesSelectionnees}
            max={6}
          />
        )}

        {niveauxDispo.length > 1 && (
          <GroupeFiltres
            titre="Niveau requis"
            options={niveauxDispo}
            valeurs={niveauxSelectionnes}
            setValeurs={setNiveauxSelectionnes}
            max={6}
          />
        )}

        {paysDispo.length > 1 && (
          <GroupeFiltres
            titre="Pays"
            options={paysDispo}
            valeurs={paysSelectionnes}
            setValeurs={setPaysSelectionnes}
            max={10}
          />
        )}

        {aDesFiltres && (
          <button
            type="button"
            onClick={reinitialiser}
            className="text-sm text-orange-700 hover:underline"
          >
            Réinitialiser les filtres
          </button>
        )}
      </aside>

      <div>
        <p aria-live="polite" className="text-sm text-stone-500">
          {filtrees.length} formation{filtrees.length > 1 ? "s" : ""} trouvée
          {filtrees.length > 1 ? "s" : ""}
          {aDesFiltres && (
            <span className="text-stone-400"> sur {formations.length}</span>
          )}
        </p>

        {filtrees.length === 0 ? (
          <div>
            <EtatVideFormations />
            {aDesFiltres && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={reinitialiser}
                  className="mt-4 text-sm font-medium text-orange-700 hover:underline"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtrees.map((formation) => (
              <FormationCard key={formation.slug} formation={formation} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
function GroupeFiltres({
  titre,
  options,
  valeurs,
  setValeurs,
  max,
}: {
  titre: string;
  options: string[];
  valeurs: string[];
  setValeurs: (valeurs: string[]) => void;
  max: number;
}) {
  const [tousAffiches, setTousAffiches] = useState(false);
  const visibles = tousAffiches ? options : options.slice(0, max);

  function toggle(valeur: string) {
    setValeurs(
      valeurs.includes(valeur)
        ? valeurs.filter((element) => element !== valeur)
        : [...valeurs, valeur]
    );
  }

  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-stone-500">
        {titre}
      </h3>
      <ul className="mt-2 space-y-1.5">
        {visibles.map((option) => (
          <li key={option}>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-700 hover:text-stone-900">
              <input
                type="checkbox"
                checked={valeurs.includes(option)}
                onChange={() => toggle(option)}
                className="size-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
              />
              <span className="capitalize">{option}</span>
            </label>
          </li>
        ))}
      </ul>
      {options.length > max && (
        <button
          type="button"
          onClick={() => setTousAffiches(!tousAffiches)}
          className="mt-2 text-xs font-medium text-orange-700 hover:underline"
        >
          {tousAffiches ? "Réduire" : `Voir tout (${options.length})`}
        </button>
      )}
    </div>
  );
}

