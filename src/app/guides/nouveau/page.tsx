import { notFound } from "next/navigation";

import { NouveauGuideForm } from "./NouveauGuideForm";

/**
 * Éditeur de guides : outil d'administration local.
 *
 * En production cette page serait un formulaire public capable d'écrire dans
 * `data/guides.json` et de consommer la clé `DEEPSEEK_API_KEY` via
 * `/api/guides`. Le contenu publié passe par l'admin local
 * (`scholarship_scraper/serveur.py`) puis par un `git push` qui déclenche le
 * rebuild : la page répond donc 404 en production. En développement elle reste
 * pleinement fonctionnelle.
 */
export default function NouveauGuidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <NouveauGuideForm />;
}
