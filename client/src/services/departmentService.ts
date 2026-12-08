import { apiGet, apiPost, apiPut } from "../lib/api";
import type { Department, DepartmentInput } from "../types/department";

export function getDepartments(): Promise<Department[]> {
  return apiGet<Department[]>("/api/departments");
}

export function createDepartment(input: DepartmentInput): Promise<Department> {
  return apiPost<Department>("/api/departments", input);
}

export function updateDepartment(
  id: number,
  input: DepartmentInput,
): Promise<Department> {
  return apiPut<Department>(`/api/departments/${id}`, input);
}
