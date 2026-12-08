import i18n from "../i18n";
import type { ProgressStatus } from "../types/plan";

export function progressStatusLabel(status: ProgressStatus): string {
  return i18n.t(`status.progress.${status}`);
}
