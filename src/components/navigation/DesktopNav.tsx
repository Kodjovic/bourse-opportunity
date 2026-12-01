"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FocusEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";

import { Chevron } from "@/components/navigation/Chevron";
import {
  NAV_PRINCIPALE,
  estCheminActif,
  idDeclencheur,
  idPanneau,
} from "@/lib/navigation";

/** Petite tolérance pour passer du déclencheur au panneau à la souris. */
const DELAI_FERMETURE_MS = 150;

export function DesktopNav() {
  const pathname = usePathname();

  /*
   * On mémorise le chemin au moment de l'ouverture : dès que la route change,
   * le menu se referme de lui-même, sans effet de synchronisation.
   */
  const [menu, setMenu] = useState<{ id: string; chemin: string } | null>(null);
  const ouvert = menu && menu.chemin === pathname ? menu.id : null;

  const navRef = useRef<HTMLElement>(null);
  const panneauxRef = useRef<Record<string, HTMLDivElement | null>>({});
  const declencheursRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const minuterieRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusEnAttenteRef = useRef<string | null>(null);

  function annulerFermeture() {
    if (minuterieRef.current) {
      clearTimeout(minuterieRef.current);
      minuterieRef.current = null;
    }
  }

  function ouvrir(id: string) {
    annulerFermeture();
    setMenu({ id, chemin: pathname });
  }

  function programmerFermeture() {
    annulerFermeture();
    minuterieRef.current = setTimeout(() => {
      minuterieRef.current = null;
      setMenu(null);
    }, DELAI_FERMETURE_MS);
  }

  function basculer(id: string) {
    annulerFermeture();
    setMenu((precedent) =>
      precedent && precedent.id === id && precedent.chemin === pathname
        ? null
        : { id, chemin: pathname }
    );
  }

  function fermerEtRendreFocus(id: string) {
    setMenu(null);
    declencheursRef.current[id]?.focus();
  }

  // Fermeture au clic / toucher en dehors de la navigation.
  useEffect(() => {
    function surPointeurExterieur(evenement: PointerEvent) {
      if (navRef.current && !navRef.current.contains(evenement.target as Node)) {
        setMenu(null);
      }
    }

    document.addEventListener("pointerdown", surPointeurExterieur);
    return () =>
      document.removeEventListener("pointerdown", surPointeurExterieur);
  }, []);

  // Nettoyage de la minuterie de survol au démontage.
  useEffect(() => {
    return () => {
      if (minuterieRef.current) clearTimeout(minuterieRef.current);
    };
  }, []);

  /*
   * Échap ferme aussi un menu ouvert au survol, alors que le focus est encore
   * hors de la navigation (ex. champ de recherche). Le retour de focus sur le
   * déclencheur est déjà assuré par `surToucheNav` quand le focus est dedans.
   */
  useEffect(() => {
    if (!ouvert) return;

    function surEchap(evenement: KeyboardEvent) {
      if (evenement.key === "Escape") setMenu(null);
    }

    document.addEventListener("keydown", surEchap);
    return () => document.removeEventListener("keydown", surEchap);
  }, [ouvert]);

  // Focus du premier lien après une ouverture au clavier (flèche bas / haut).
  useEffect(() => {
    const idEnAttente = focusEnAttenteRef.current;
    if (!idEnAttente || idEnAttente !== ouvert) return;
    focusEnAttenteRef.current = null;
    panneauxRef.current[idEnAttente]
      ?.querySelector<HTMLAnchorElement>("a[href]")
      ?.focus();
  }, [ouvert]);

  function surToucheNav(evenement: ReactKeyboardEvent<HTMLElement>) {
    if (evenement.key !== "Escape" || !ouvert) return;
    evenement.stopPropagation();
    fermerEtRendreFocus(ouvert);
  }

  function surToucheDeclencheur(
    evenement: ReactKeyboardEvent<HTMLButtonElement>,
    id: string
  ) {
    if (evenement.key !== "ArrowDown" && evenement.key !== "ArrowUp") return;
    evenement.preventDefault();
    focusEnAttenteRef.current = id;
    setMenu({ id, chemin: pathname });
  }

  function surTouchePanneau(
    evenement: ReactKeyboardEvent<HTMLDivElement>,
    id: string
  ) {
    if (evenement.key !== "ArrowDown" && evenement.key !== "ArrowUp") return;

    const liens = Array.from(
      panneauxRef.current[id]?.querySelectorAll<HTMLAnchorElement>("a[href]") ??
        []
    );
    if (liens.length === 0) return;

    evenement.preventDefault();
    const index = liens.indexOf(document.activeElement as HTMLAnchorElement);
    const suivant =
      evenement.key === "ArrowDown"
        ? (index + 1) % liens.length
        : (index - 1 + liens.length) % liens.length;
    liens[suivant]?.focus();
  }

  function surSortieFocus(evenement: FocusEvent<HTMLLIElement>, id: string) {
    const cible = evenement.relatedTarget as Node | null;
    if (cible && !evenement.currentTarget.contains(cible) && ouvert === id) {
      setMenu(null);
    }
  }

  const classeDeclencheurIcone =
    "cursor-pointer py-2 pl-1 pr-2 text-stone-500 transition hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-300";

  return (
    <nav
      ref={navRef}
      aria-label="Navigation principale"
      onKeyDown={surToucheNav}
      className="hidden lg:block"
    >
      <ul className="flex items-center gap-1 text-sm font-medium text-stone-700">
        {NAV_PRINCIPALE.map((section) => {
          const deplie = ouvert === section.id;
          const actif = section.href
            ? estCheminActif(pathname, section.href)
            : false;

          return (
            <li
              key={section.id}
              className="relative"
              onMouseEnter={() => ouvrir(section.id)}
              onMouseLeave={programmerFermeture}
              onBlur={(evenement) => surSortieFocus(evenement, section.id)}
            >
              {section.href ? (
                // Déclencheur scindé : le libellé mène au hub, le chevron déplie.
                <div
                  className={`flex items-center rounded-lg transition ${
                    deplie || actif ? "bg-stone-100" : "hover:bg-stone-100"
                  }`}
                >
                  <Link
                    href={section.href}
                    aria-current={actif ? "page" : undefined}
                    className="rounded-l-lg py-1.5 pl-3 pr-1 font-medium text-stone-700 transition hover:text-stone-900"
                  >
                    {section.label}
                  </Link>
                  <button
                    ref={(element) => {
                      declencheursRef.current[section.id] = element;
                    }}
                    id={idDeclencheur(section.id)}
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={deplie}
                    aria-controls={idPanneau(section.id)}
                    aria-label={`Ouvrir le menu ${section.label}`}
                    onClick={() => basculer(section.id)}
                    onKeyDown={(evenement) =>
                      surToucheDeclencheur(evenement, section.id)
                    }
                    className={`rounded-r-lg ${classeDeclencheurIcone}`}
                  >
                    <Chevron ouvert={deplie} />
                  </button>
                </div>
              ) : (
                // Pas de page hub : tout le libellé sert de déclencheur.
                <button
                  ref={(element) => {
                    declencheursRef.current[section.id] = element;
                  }}
                  id={idDeclencheur(section.id)}
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={deplie}
                  aria-controls={idPanneau(section.id)}
                  aria-label={`Ouvrir le menu ${section.label}`}
                  onClick={() => basculer(section.id)}
                  onKeyDown={(evenement) =>
                    surToucheDeclencheur(evenement, section.id)
                  }
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium transition hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-300 ${
                    deplie ? "bg-stone-100 text-stone-900" : ""
                  }`}
                >
                  {section.label}
                  <Chevron ouvert={deplie} />
                </button>
              )}

              {deplie && (
                <div
                  ref={(element) => {
                    panneauxRef.current[section.id] = element;
                  }}
                  id={idPanneau(section.id)}
                  onKeyDown={(evenement) =>
                    surTouchePanneau(evenement, section.id)
                  }
                  className="absolute left-0 top-full z-50 mt-1 w-72 rounded-xl border border-stone-200 bg-white p-2 shadow-lg"
                >
                  {section.colonnes.map((colonne, indexColonne) => (
                    <div key={colonne.titre ?? `colonne-${indexColonne}`}>
                      {colonne.titre && (
                        <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                          {colonne.titre}
                        </p>
                      )}
                      <ul>
                        {colonne.liens.map((lien) => (
                          <li key={`${lien.href}-${lien.label}`}>
                            <Link
                              href={lien.href}
                              onClick={() => setMenu(null)}
                              aria-current={
                                pathname === lien.href ? "page" : undefined
                              }
                              className="block rounded-lg px-2 py-2 transition hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-300"
                            >
                              <span className="block text-sm font-medium text-stone-800">
                                {lien.label}
                              </span>
                              {lien.description && (
                                <span className="mt-0.5 block text-xs font-normal text-stone-500">
                                  {lien.description}
                                </span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
