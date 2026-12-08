import type { JobRole } from "./template";

export type ProgressStatus = "not_started" | "in_progress" | "completed";

export interface PlanItem {
  planItemId: number;
  moduleId: number;
  position: number;
  title: string;
  estimatedMinutes: number;
  stepCount: number;
  status: ProgressStatus;
  currentStep: number;
  progressPercent: number;
  bestScore: number | null;
  deadline: string | null;
}

export interface PlanView {
  planId: number;
  templateName: string;
  jobRole: JobRole;
  items: PlanItem[];
  completedCount: number;
  totalCount: number;
  nextModuleId: number | null;
}
