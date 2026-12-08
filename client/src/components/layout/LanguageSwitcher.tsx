import { CaretDownIcon, GlobeIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

const UI_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "da", label: "Dansk" },
];

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  return (
    <div className="relative flex items-center">
      <label htmlFor="ui-language" className="sr-only">
        {t("header.language")}
      </label>
      <GlobeIcon
        aria-hidden="true"
        size={20}
        className="pointer-events-none absolute left-2 text-neutral-900"
      />
      <select
        id="ui-language"
        value={i18n.resolvedLanguage}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="cursor-pointer appearance-none rounded-md border border-neutral-300 bg-neutral-0 py-2 pl-9 pr-8 text-body text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-neutral-900">
        {UI_LANGUAGES.map((language) => (
          <option
            key={language.code}
            value={language.code}
            lang={language.code}>
            {language.label}
          </option>
        ))}
      </select>
      <CaretDownIcon
        aria-hidden="true"
        size={16}
        className="pointer-events-none absolute right-2 text-neutral-900"
      />
    </div>
  );
}
