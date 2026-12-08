import type { JobRole } from "./template";

export type OffboardingCategory =
  | "Access and security"
  | "Data and handover"
  | "Equipment and practical";

export interface OffboardingItemTranslation {
  text: string;
  options: string[];
}

export type OffboardingTranslations = Record<
  string,
  OffboardingItemTranslation
>;

export interface OffboardingTemplateItem {
  id: number;
  category: OffboardingCategory;
  text: string;
  position: number;
  options: string[];
  updatedAt: string;
  translations: OffboardingTranslations;
}

export interface OffboardingTemplateItemInput {
  category: OffboardingCategory;
  text: string;
  options: string[];
  translations: OffboardingTranslations;
}

export type OffboardingReason = "leaving" | "role_change";
export type OffboardingTaskStatus = "not_started" | "in_progress" | "done";

export interface OffboardingCaseSummary {
  id: number;
  userId: number;
  employeeName: string;
  departmentName: string;
  reason: OffboardingReason;
  startDate: string;
  doneCount: number;
  totalCount: number;
  closedAt: string | null;
}

export interface OffboardingTask {
  id: number;
  category: OffboardingCategory;
  text: string;
  position: number;
  options: string[];
  status: OffboardingTaskStatus;
  choice: string | null;
  assignedToId: number | null;
  assignedToName: string | null;
  receivingColleagueId: number | null;
  receivingColleagueName: string | null;
  doneByName: string | null;
  doneAt: string | null;
  translations: OffboardingTranslations;
}

export interface OffboardingCaseDetail extends OffboardingCaseSummary {
  jobRole: JobRole | null;
  tasks: OffboardingTask[];
}

export interface MyTask extends OffboardingTask {
  caseId: number;
  employeeId: number;
  employeeName: string;
  departmentName: string;
  reason: OffboardingReason;
  startDate: string;
}

export interface CreateCaseInput {
  userId: number;
  reason: OffboardingReason;
  startDate: string;
}

export interface UpdateTaskInput {
  assignedToId: number | null;
  choice: string | null;
  receivingColleagueId: number | null;
  status: OffboardingTaskStatus;
}
