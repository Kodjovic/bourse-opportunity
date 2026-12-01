import Link from "next/link";

import { DesktopNav } from "@/components/navigation/DesktopNav";
import { MobileNav } from "@/components/navigation/MobileNav";
import { SearchForm } from "@/components/SearchForm";
import { LIEN_A_PROPOS } from "@/lib/navigation";
import { SITE_NAME } from "@/lib/site";

/**
 * Barre de navigation globale (montée une seule fois dans `layout.tsx`).
 *
 * - Desktop (≥ 1024 px) : `DesktopNav` avec menus déroulants (survol + clic).
 * - Mobile (< 1024 px) : `MobileNav` (hamburger + accordéons).
 * - Recherche : `SearchForm` inchangé, pleine largeur sous le logo en mobile.
 */
export function Header() {
  return (
    <header className="relative border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="mr-auto flex items-center gap-2 font-serif text-xl font-semibold text-stone-900"
        >
          <span aria-hidden className="text-2xl leading-none">
            🌍
          </span>
          {SITE_NAME}
        </Link>

        <DesktopNav />

        <Link
          href={LIEN_A_PROPOS.href}
          className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-900 lg:inline-block"
        >
          {LIEN_A_PROPOS.label}
        </Link>

        <div className="order-last w-full [&>form]:max-w-none lg:order-none lg:w-auto lg:[&>form]:max-w-xs">
          <SearchForm />
        </div>

        <MobileNav />
      </div>
    </header>
  );
}

