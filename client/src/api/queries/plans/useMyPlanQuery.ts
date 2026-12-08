import { useQuery } from "@tanstack/react-query";
import { getMyPlan } from "../../../services/planService";
import { APIError } from "../../../lib/api";
import type { PlanView } from "../../../types/plan";

export function useMyPlanQuery() {
  return useQuery<PlanView | null>({
    queryKey: ["plans", "me"],
    queryFn: async () => {
      try {
        return await getMyPlan();
      } catch (error) {
        if (error instanceof APIError && error.status === 404) return null;
        throw error;
      }
    },
  });
}
