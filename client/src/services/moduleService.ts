import { apiGet, apiPost, apiPut } from "../lib/api";
import type {
  Module,
  ModuleListItem,
  Quiz,
  QuizAnswer,
  QuizResult,
} from "../types/module";

export function getModules(): Promise<ModuleListItem[]> {
  return apiGet<ModuleListItem[]>("/api/modules");
}

export function getModule(id: number): Promise<Module> {
  return apiGet<Module>(`/api/modules/${id}`);
}

export function getQuiz(moduleId: number): Promise<Quiz> {
  return apiGet<Quiz>(`/api/modules/${moduleId}/quiz`);
}

export function submitQuiz(
  moduleId: number,
  answers: QuizAnswer[],
): Promise<QuizResult> {
  return apiPost<QuizResult>(`/api/modules/${moduleId}/quiz`, { answers });
}

export function saveProgress(moduleId: number, step: number): Promise<void> {
  return apiPut<void>(`/api/modules/${moduleId}/progress`, { step });
}
