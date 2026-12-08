import { apiGet, apiPost, apiPut } from "../lib/api";
import type {
  OffboardingTemplateItem,
  OffboardingTemplateItemInput,
  OffboardingCaseSummary,
  OffboardingCaseDetail,
  CreateCaseInput,
  UpdateTaskInput,
  MyTask,
} from "../types/offboarding";

export function getTemplateItems(): Promise<OffboardingTemplateItem[]> {
  return apiGet<OffboardingTemplateItem[]>("/api/offboarding/template");
}

export function createTemplateItem(
  input: OffboardingTemplateItemInput,
): Promise<OffboardingTemplateItem> {
  return apiPost<OffboardingTemplateItem>("/api/offboarding/template", input);
}

export function updateTemplateItem(
  id: number,
  input: OffboardingTemplateItemInput,
): Promise<OffboardingTemplateItem> {
  return apiPut<OffboardingTemplateItem>(
    `/api/offboarding/template/${id}`,
    input,
  );
}

export function getCases(): Promise<OffboardingCaseSummary[]> {
  return apiGet<OffboardingCaseSummary[]>("/api/offboarding/cases");
}

export function createCase(input: CreateCaseInput): Promise<{ id: number }> {
  return apiPost<{ id: number }>("/api/offboarding/cases", input);
}

export function getCase(id: number): Promise<OffboardingCaseDetail> {
  return apiGet<OffboardingCaseDetail>(`/api/offboarding/cases/${id}`);
}

export function updateTask(
  id: number,
  input: UpdateTaskInput,
): Promise<{ ok: true }> {
  return apiPut<{ ok: true }>(`/api/offboarding/tasks/${id}`, input);
}

export function closeCase(id: number): Promise<{ ok: true }> {
  return apiPost<{ ok: true }>(`/api/offboarding/cases/${id}/close`);
}

export function getMyTasks(): Promise<MyTask[]> {
  return apiGet<MyTask[]>("/api/offboarding/tasks/me");
}
