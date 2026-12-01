import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DATA_PATH = path.join(process.cwd(), "data", "guides.json");

/**
 * Enregistre (ou met à jour) un guide dans `data/guides.json`.
 *
 * Outil d'édition locale uniquement : en production (image `standalone`), une
 * écriture sur le disque du conteneur n'est jamais persistée dans le dépôt. Le
 * contenu publié passe par l'admin local (`scholarship_scraper/serveur.py`)
 * puis par un `git push` qui déclenche un rebuild. On répond donc 404 en
 * production pour ne pas laisser une écriture non authentifiée accessible.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const newGuide: { slug?: string } = await request.json();

    // Lire les guides existants
    const fileData = await fs.readFile(DATA_PATH, "utf-8");
    const guides: Array<{ slug?: string }> = JSON.parse(fileData);

    // Ajouter le nouveau guide (ou mettre à jour si le slug existe)
    const index = guides.findIndex((g) => g.slug === newGuide.slug);
    if (index !== -1) {
      guides[index] = newGuide;
    } else {
      guides.unshift(newGuide); // Ajouter au début
    }

    // Sauvegarder
    await fs.writeFile(DATA_PATH, JSON.stringify(guides, null, 2), "utf-8");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur API Guides:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de sauvegarder le guide" },
      { status: 500 }
    );
  }
}
