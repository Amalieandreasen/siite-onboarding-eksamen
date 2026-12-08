import { apiGet, apiPost, apiPut } from "../lib/api";
import type { SystemInput, SystemItem } from "../types/system";

export function getSystems(): Promise<SystemItem[]> {
  return apiGet<SystemItem[]>("/api/systems");
}

export function createSystem(input: SystemInput): Promise<SystemItem> {
  return apiPost<SystemItem>("/api/systems", input);
}

export function updateSystem(
  id: number,
  input: SystemInput,
): Promise<SystemItem> {
  return apiPut<SystemItem>(`/api/systems/${id}`, input);
}
