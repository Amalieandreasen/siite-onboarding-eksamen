import i18n from "../i18n";
import type { ProgressStatus } from "../types/plan";
import type {
  OffboardingCaseSummary,
  OffboardingCategory,
  OffboardingReason,
  OffboardingTask,
} from "../types/offboarding";

export const REASONS: OffboardingReason[] = ["leaving", "role_change"];

export function reasonLabel(reason: OffboardingReason): string {
  return i18n.t(`reason.${reason}`);
}
// Sagens status ud fra fremgangen. En lukket sag er altid færdig
export function caseStatus(
  c: Pick<OffboardingCaseSummary, "doneCount" | "totalCount" | "closedAt">,
): ProgressStatus {
  if (c.closedAt !== null) return "completed";
  if (c.doneCount === 0) return "not_started";
  return "in_progress";
}

export const offboardingCategories: OffboardingCategory[] = [
  "Access and security",
  "Data and handover",
  "Equipment and practical",
];

// Kategorien gemmes på engelsk i databasen. Kun visningen oversættes
export function categoryLabel(category: OffboardingCategory): string {
  return i18n.t(`offboardingCategory.${category}`);
}

type Translatable = Pick<OffboardingTask, "text" | "options" | "translations">;

interface LocalizedTask {
  text: string;
  options: string[];
  language: string;
}

// Opgavens tekst og valg på brugerfladens sprog. Mangler oversættelsen, vises engelsk
export function localizeTask(item: Translatable): LocalizedTask {
  const translation = item.translations[i18n.language];
  if (!translation) {
    return { text: item.text, options: item.options, language: "en" };
  }

  return {
    text: translation.text,
    options: translation.options,
    language: i18n.language,
  };
}

// Det valgte svar på brugerfladens sprog. choice er altid den engelske værdi
export function choiceLabel(item: Translatable, choice: string): string {
  const index = item.options.indexOf(choice);
  return localizeTask(item).options[index] ?? choice;
}
