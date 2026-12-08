import i18n from "../i18n";
import type { UserStatus } from "../types/user";

export const USER_STATUSES: UserStatus[] = ["active", "invited", "offboarded"];

export function statusLabel(status: UserStatus): string {
  return i18n.t(`status.user.${status}`);
}
