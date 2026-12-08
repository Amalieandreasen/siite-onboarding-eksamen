import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";
import { da } from "./da";

// Brugerfladens sprog gemmes i browseren. Modulernes indhold vises i stedet
// på brugerens sprog fra databasen, med engelsk som fallback
const STORAGE_KEY = "uiLanguage";

// localStorage kan være slået fra, fx i privat browsing. Så bruges engelsk
function savedLanguage(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "en";
  } catch {
    return "en";
  }
}

// Ved sprogskift: lang på <html> opdateres (skærmlæsere og stavekontrol), og valget gemmes
i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Valget gælder kun, indtil siden genindlæses
  }
});

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    da: { translation: da },
  },
  lng: savedLanguage(),
  fallbackLng: "en",
  supportedLngs: ["en", "da"],
  // React escaper selv teksten, så i18next skal ikke gøre det en gang til
  interpolation: { escapeValue: false },
});

export default i18n;
