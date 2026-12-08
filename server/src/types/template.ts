export type JobRole = "appointment_setter" | "salesperson";

export interface TemplateListItem {
  id: number;
  name: string;
  jobRole: JobRole;
  language: string;
  departmentId: number | null;
  updatedAt: string;
  moduleCount: number;
  usedBy: number;
}

export interface TemplateItem {
  moduleId: number;
  position: number;
  title: string;
  estimatedMinutes: number;
  hasVideo: boolean;
  hasWalkthrough: boolean;
  hasQuiz: boolean;
}

export interface TemplateDetails extends TemplateListItem {
  items: TemplateItem[];
}

export interface TemplateInput {
  name: string;
  jobRole: JobRole;
  language: string;
  moduleIds: number[];
}

export type SaveTemplateResult =
  | { ok: true; id: number }
  | { ok: false; reason: "not_found" | "unknown_module" };
