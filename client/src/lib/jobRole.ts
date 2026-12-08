import i18n from "../i18n";
import type { JobRole } from "../types/template";

export const JOB_ROLES: JobRole[] = ["appointment_setter", "salesperson"];

export function jobRoleLabel(role: JobRole): string {
  return i18n.t(`jobRole.${role}`);
}
