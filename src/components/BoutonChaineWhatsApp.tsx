"use client";

import { sendGAEvent } from "@next/third-parties/google";

import { CHAINE_WHATSAPP_URL } from "@/lib/site";

type Emplacement = "epreuves" | "bourses";

/** Texte d'accroche affiché au-dessus du bouton, selon la page. */
const TEXTES: Record<Emplacement, string> = {
  epreuves: "Reçois les nouvelles épreuves directement sur WhatsApp.",
  bourses: "Ne rate plus une date limite : reçois les bourses sur WhatsApp.",
};

interface BoutonChaineWhatsAppProps {
  /** Page d'origine : pilote le texte et le paramètre GA `emplacement`. */
  emplacement: Emplacement;
  /** Classes d'espacement fournies par l'appelant (ex. « mb-10 »). */
  className?: string;
}

/**
 * Encart « Rejoindre la chaîne WhatsApp » (abonnement à la chaîne).
 *
 * Volontairement un simple lien `target="_blank"` : aucune fenêtre surgissante,
 * aucune interception du clic — les boutons de téléchargement voisins ne sont
 * jamais gênés. L'événement GA `clic_whatsapp` est poussé dans le dataLayer
 * (opération synchrone, sans requête bloquante).
 *
 * Contraste : texte vert très foncé sur le vert WhatsApp officiel (#25D366),
 * soit ≈ 7:1 — le texte blanc sur ce même vert ne donnerait que ≈ 2:1.
 */
export function BoutonChaineWhatsApp({
  emplacement,
  className = "",
}: BoutonChaineWhatsAppProps) {
  function surClic() {
    sendGAEvent("event", "clic_whatsapp", {
      emplacement,
      page: window.location.pathname,
    });
  }

  return (
    <div
      className={`rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5 ${className}`}
    >
      <p className="text-center text-sm font-semibold text-emerald-900 sm:text-left">
        {TEXTES[emplacement]}
      </p>
      <a
        href={CHAINE_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={surClic}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#0b2e13] shadow-sm transition hover:brightness-95 active:scale-[0.98] sm:mt-0 sm:w-auto sm:shrink-0"
      >
        <svg
          aria-hidden="true"
          className="size-5 shrink-0 fill-current"
          viewBox="0 0 24 24"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.412.001 12.049c0 2.123.54 4.197 1.566 6.073L0 24l6.082-1.594a11.946 11.946 0 005.96 1.584h.005c6.635 0 12.045-5.413 12.048-12.051a11.85 11.85 0 00-3.418-8.521z" />
        </svg>
        Rejoindre la chaîne WhatsApp
      </a>
    </div>
  );
}
