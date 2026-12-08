import i18n from "../i18n";

// Formatet laves ved hvert kald, så datoen følger det valgte sprog
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}
