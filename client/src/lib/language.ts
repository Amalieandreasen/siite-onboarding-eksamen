import i18n from "../i18n";

// Sprog, som indhold og brugere kan have. Navnet vises på brugerfladens sprog
export const LANGUAGES = [{ code: "en" }, { code: "da" }] as const;

type LanguageCode = (typeof LANGUAGES)[number]["code"];

function isKnownLanguage(code: string): code is LanguageCode {
  return LANGUAGES.some((lang) => lang.code === code);
}

export function languageLabel(code: string): string {
  return isKnownLanguage(code) ? i18n.t(`language.${code}`) : code;
}
