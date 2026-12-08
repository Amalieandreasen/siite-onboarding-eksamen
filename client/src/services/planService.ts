import { apiDelete, apiGet, apiPost, apiPut } from "../lib/api";
import type { PlanView } from "../types/plan";

export function getMyPlan(): Promise<PlanView> {
  return apiGet<PlanView>("/api/plans/me");
}

export function getUserPlan(userId: number): Promise<PlanView> {
  return apiGet<PlanView>(`/api/users/${userId}/plan`);
}

export function addPlanItems(
  userId: number,
  moduleIds: number[],
): Promise<PlanView> {
  return apiPost<PlanView>(`/api/users/${userId}/plan/items`, { moduleIds });
}

export function removePlanItem(
  userId: number,
  planItemId: number,
): Promise<PlanView> {
  return apiDelete<PlanView>(`/api/users/${userId}/plan/items/${planItemId}`);
}

export function reorderPlan(
  userId: number,
  planItemIds: number[],
): Promise<PlanView> {
  return apiPut<PlanView>(`/api/users/${userId}/plan/order`, { planItemIds });
}
