import i18n from "../i18n";

// brødkrummen på Edit/Create template og fejlsiden
export function templateTrail() {
  return [
    { label: i18n.t("nav.content"), to: "/content" },
    { label: i18n.t("content.templates"), to: "/content/templates" },
  ];
}
