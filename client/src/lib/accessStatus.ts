import type { AccessItem } from "../types/access";

export type AccessStatus = "ready" | "reported" | "not_checked";

export function getAccessStatus(item: AccessItem): AccessStatus {
  if (item.hasAccess === true) return "ready";
  if (item.hasAccess === false && item.reportedAt) return "reported";
  return "not_checked";
}
