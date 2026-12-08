import { apiGet, apiPost, apiPut } from "../lib/api";
import type { AccessInput, AccessItem } from "../types/access";

export function getMyAccess(): Promise<AccessItem[]> {
  return apiGet<AccessItem[]>("/api/access/me");
}

export function setAccess(
  systemId: number,
  input: AccessInput,
): Promise<Pick<AccessItem, "hasAccess" | "checkedAt">> {
  return apiPut<Pick<AccessItem, "hasAccess" | "checkedAt">>(
    `/api/access/me/${systemId}`,
    input,
  );
}

export function reportMissing(
  systemId: number,
): Promise<Pick<AccessItem, "reportedAt">> {
  return apiPost<Pick<AccessItem, "reportedAt">>(
    `/api/access/me/${systemId}/report`,
  );
}
