import "i18next";
import type { en } from "./en";

// Gør nøglerne typesikre: t("findes.ikke") giver en TypeScript-fejl
declare module "i18next" {
  interface CustomTypeOptions {
    resources: { translation: typeof en };
  }
}
