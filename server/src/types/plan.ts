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

export type CreatePlanResult =
  | { ok: true; planId: number }
  | { ok: false; reason: "unknown_template" | "already_has_plan" };

export type PlanEditResult =
  | { ok: true }
  | {
      ok: false;
      reason: "not_found" | "already_in_plan" | "invalid_order";
    };
