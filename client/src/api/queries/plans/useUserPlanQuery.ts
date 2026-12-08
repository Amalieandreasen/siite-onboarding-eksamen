import { useQuery } from "@tanstack/react-query";
import { APIError } from "../../../lib/api";
import type { PlanView } from "../../../types/plan";
import { getUserPlan } from "../../../services/planService";

export function useUserPlanQuery(userId: number) {
  return useQuery<PlanView | null>({
    queryKey: ["users", userId, "plan"],
    queryFn: async () => {
      try {
        return await getUserPlan(userId);
      } catch (error) {
        if (error instanceof APIError && error.status === 404) return null;
        throw error;
      }
    },
    enabled: Number.isInteger(userId) && userId > 0,
  });
}
