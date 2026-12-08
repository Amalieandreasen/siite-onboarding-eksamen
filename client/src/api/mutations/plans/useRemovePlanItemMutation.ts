import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removePlanItem } from "../../../services/planService";

export function useRemovePlanItemMutation(userId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planItemId: number) => removePlanItem(userId, planItemId),
    onSuccess: (plan) => {
      queryClient.setQueryData(["users", userId, "plan"], plan);
    },
  });
}
