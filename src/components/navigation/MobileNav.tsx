"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Chevron } from "@/components/navigation/Chevron";
import {
  LIEN_A_PROPOS,
  NAV_PRINCIPALE,
  estCheminActif,
  idPanneau,
} from "@/lib/navigation";

export function MobileNav() {
  const pathname = usePathname();

  /*
   * On mémorise le chemin au moment de l'ouverture : dès que la route change
   * (navigation via un lien du menu), le panneau se referme de lui-même.
   */
  const [etat, setEtat] = useState<{
    ouvert: boolean;
    section: string | null;
    chemin: string;
  }>({ ouvert: false, section: null, chemin: "" });

  const menuOuvert = etat.ouvert && etat.chemin === pathname;
  const sectionOuverte = menuOuvert ? etat.section : null;

  const racineRef = useRef<HTMLDivElement>(null);
  const boutonRef = useRef<HTMLButtonElement>(null);

  function fermer() {
    setEtat({ ouvert: false, section: null, chemin: pathname });
  }

  function basculerMenu() {
    setEtat({ ouvert: !menuOuvert, section: null, chemin: pathname });
  }

  function basculerSection(id: string) {
    setEtat({
      ouvert: true,
      section: sectionOuverte === id ? null : id,
      chemin: pathname,
    });
  }

  // Échap ferme le panneau et rend le focus au hamburger.
  useEffect(() => {
    if (!menuOuvert) return;

    function surToucheClavier(evenement: KeyboardEvent) {
      if (evenement.key !== "Escape") return;
      setEtat({ ouvert: false, section: null, chemin: pathname });
      boutonRef.current?.focus();
    }

    document.addEventListener("keydown", surToucheClavier);
    return () => document.removeEventListener("keydown", surToucheClavier);
  }, [menuOuvert, pathname]);

  // Fermeture au clic / toucher en dehors du menu.
  useEffect(() => {
    if (!menuOuvert) return;

    function surPointeurExterieur(evenement: PointerEvent) {
      if (
        racineRef.current &&
        !racineRef.current.contains(evenement.target as Node)
      ) {
        setEtat({ ouvert: false, section: null, chemin: pathname });
      }
    }

    document.addEventListener("pointerdown", surPointeurExterieur);
    return () =>
      document.removeEventListener("pointerdown", surPointeurExterieur);
  }, [menuOuvert, pathname]);

  return (
    <div ref={racineRef} className="lg:hidden">
      <button
        ref={boutonRef}
        type="button"
        aria-expanded={menuOuvert}
        aria-controls="nav-mobile"
        aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={basculerMenu}
        className="flex size-11 cursor-pointer items-center justify-center rounded-lg border border-stone-200 text-stone-700 transition hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-300"
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          {menuOuvert ? (
            <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {menuOuvert && (
        <div
          id="nav-mobile"
          className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-stone-200 bg-white shadow-lg"
        >
          <nav
            aria-label="Navigation mobile"
            className="mx-auto max-w-6xl px-4 py-2"
          >
            <ul className="divide-y divide-stone-100">
              {NAV_PRINCIPALE.map((section) => {
                const deplie = sectionOuverte === section.id;
                const actif = section.href
                  ? estCheminActif(pathname, section.href)
                  : false;

                return (
                  <li key={section.id}>
                    {/* Libellé cliquable vers le hub + chevron séparé pour déplier */}
                    <div className="flex items-stretch">
                      {section.href ? (
                        <Link
                          href={section.href}
                          onClick={fermer}
                          aria-current={actif ? "page" : undefined}
                          className="flex min-h-12 flex-1 items-center px-2 text-sm font-medium text-stone-900 transition hover:text-orange-700"
                        >
                          {section.label}
                        </Link>
                      ) : (
                        <span className="flex min-h-12 flex-1 items-center px-2 text-sm font-medium text-stone-900">
                          {section.label}
                        </span>
                      )}

                      <button
                        type="button"
                        aria-expanded={deplie}
                        aria-controls={idPanneau(section.id)}
                        aria-label={`${deplie ? "Replier" : "Déplier"} ${section.label}`}
                        onClick={() => basculerSection(section.id)}
                        className="flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-300"
                      >
                        <Chevron ouvert={deplie} />
                      </button>
                    </div>

                    <div
                      id={idPanneau(section.id)}
                      aria-hidden={!deplie}
                      inert={!deplie}
                      className={`grid transition-[grid-template-rows] duration-200 ${
                        deplie ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <ul className="pb-2">
                          {section.colonnes
                            .flatMap((colonne) => colonne.liens)
                            .map((lien) => (
                              <li key={`${lien.href}-${lien.label}`}>
                                <Link
                                  href={lien.href}
                                  onClick={fermer}
                                  aria-current={
                                    pathname === lien.href ? "page" : undefined
                                  }
                                  className="flex min-h-11 items-center rounded-lg px-4 text-sm text-stone-700 transition hover:bg-stone-100 hover:text-stone-900"
                                >
                                  <span
                                    aria-hidden
                                    className="mr-2 size-1 shrink-0 rounded-full bg-orange-600"
                                  />
                                  {lien.label}
                                </Link>
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                );
              })}

              <li>
                <Link
                  href={LIEN_A_PROPOS.href}
                  onClick={fermer}
                  className="flex min-h-12 items-center px-2 text-sm font-medium text-stone-900 transition hover:text-orange-700"
                >
                  {LIEN_A_PROPOS.label}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
