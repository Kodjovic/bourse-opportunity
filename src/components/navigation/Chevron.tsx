/**
 * Chevron partagé par les menus desktop et mobile.
 * Pivote de 180° lorsque le panneau associé est déplié.
 */
export function Chevron({ ouvert }: { ouvert: boolean }) {
  return (
    <svg
      className={`h-3 w-3 shrink-0 transition-transform duration-200 ${
        ouvert ? "rotate-180" : ""
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}
