import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/Breadcrumb";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    `Données traitées par ${SITE_NAME} : mesure d'audience, formulaire de ` +
    "contact et notifications push (OneSignal), avec désabonnement possible à tout moment.",
  alternates: { canonical: "/confidentialite" },
};

export default function PageConfidentialite() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Breadcrumb
        entries={[
          { label: "Accueil", href: "/" },
          { label: "Politique de confidentialité" },
        ]}
      />

      <header className="mt-6">
        <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          Politique de confidentialité
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          {SITE_NAME} ne demande aucune inscription et ne collecte aucune donnée
          personnelle pour consulter ses pages. Les seules données traitées le
          sont pour mesurer l&apos;audience, répondre à vos messages et, si vous
          l&apos;acceptez explicitement, vous envoyer des notifications.
        </p>
      </header>

      <section className="mt-10 space-y-4 text-stone-700">
        <h2 className="font-serif text-2xl font-semibold text-stone-900">
          Notifications push (OneSignal)
        </h2>
        <p>
          {SITE_NAME} utilise le service <strong>OneSignal</strong> pour vous
          envoyer des alertes (nouvelles bourses, dates limites de candidature,
          nouveaux guides). Rien n&apos;est enregistré tant que vous n&apos;avez
          pas accepté la demande d&apos;autorisation affichée par votre
          navigateur.
        </p>
        <p>
          Si vous acceptez, OneSignal enregistre un{" "}
          <strong>identifiant d&apos;abonné</strong> anonyme, associé aux
          informations techniques nécessaires à l&apos;acheminement des
          notifications (navigateur, système, fuseau horaire). Aucune autre
          donnée personnelle n&apos;est collectée à cette occasion, et cet
          identifiant ne permet pas de vous identifier nommément.
        </p>
        <p>
          Vous pouvez <strong>vous désabonner à tout moment</strong>, sans
          justification : via la cloche de notifications présente sur le site,
          ou depuis les réglages de notifications de votre navigateur (blocage
          du site). Le désabonnement est immédiat et supprime la possibilité de
          vous adresser une notification.
        </p>

        <h2 className="pt-6 font-serif text-2xl font-semibold text-stone-900">
          Mesure d&apos;audience
        </h2>
        <p>
          Le site utilise Google Analytics pour connaître les pages les plus
          consultées et améliorer la navigation ; ces statistiques sont
          agrégées et ne sont pas utilisées pour vous identifier.
        </p>

        <h2 className="pt-6 font-serif text-2xl font-semibold text-stone-900">
          Formulaire de contact
        </h2>
        <p>
          Lorsque vous nous écrivez via le formulaire de la page{" "}
          <Link href="/a-propos" className="underline hover:text-stone-900">
            À propos
          </Link>
          , seuls l&apos;adresse électronique et le message transmis sont
          utilisés pour vous répondre.
        </p>

        <h2 className="pt-6 font-serif text-2xl font-semibold text-stone-900">
          Vos droits
        </h2>
        <p>
          Vous pouvez demander l&apos;accès, la rectification ou la suppression
          des informations vous concernant en nous écrivant depuis la page{" "}
          <Link href="/a-propos" className="underline hover:text-stone-900">
            À propos
          </Link>
          . La désinscription des notifications, elle, est instantanée et ne
          nécessite aucune démarche auprès de nous.
        </p>
      </section>
    </main>
  );
}
