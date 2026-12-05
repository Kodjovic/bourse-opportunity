import Script from "next/script";

/**
 * Notifications push web OneSignal — mode « Typical Site ».
 *
 * La fenêtre de demande d'autorisation, la cloche et la notification de
 * bienvenue sont configurées dans le tableau de bord OneSignal : on ne passe
 * donc AUCUNE option de prompt ni de service worker à `init()`
 * (pas de `notifyButton`, `promptOptions`, `safari_web_id` ni
 * `serviceWorkerPath`).
 *
 * Le service worker attendu par le SDK est `public/OneSignalSDKWorker.js`,
 * servi à la racine du domaine (portée `/`) — donc rien à déclarer en code.
 *
 * Choix de chargement : `lazyOnload` (inactivité du navigateur, après `load`).
 * Le snippet officiel utilise `defer` ; la file `OneSignalDeferred` rend
 * l'ordre d'exécution indifférent, on peut donc différer sans rien perdre.
 * Le loader ne pèse que ~0,6 Ko et n'a aucun élément dans le LCP : le charger
 * après le rendu évite toute régression sur LCP / TBT.
 * → Si le taux d'abonnement déçoit, repasser les deux `strategy` en
 *   `afterInteractive` (sémantique `defer`, prompt plus précoce) suffit.
 *
 * Composant **serveur** (aucun `"use client"`) : zéro octet de JavaScript
 * ajouté au bundle client. Le script n'est émis qu'en production et seulement
 * si l'identifiant d'application est défini au moment du build.
 */
export function NotificationsPush() {
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;

  if (process.env.NODE_ENV !== "production" || !appId) return null;

  return (
    <>
      <Script
        id="onesignal-sdk"
        src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
        strategy="lazyOnload"
      />
      <Script id="onesignal-init" strategy="lazyOnload">
        {`window.OneSignalDeferred = window.OneSignalDeferred || [];
OneSignalDeferred.push(async function (OneSignal) {
  await OneSignal.init({ appId: ${JSON.stringify(appId)} });
});`}
      </Script>
    </>
  );
}
