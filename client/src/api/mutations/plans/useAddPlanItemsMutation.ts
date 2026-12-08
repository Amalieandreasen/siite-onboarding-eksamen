import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addPlanItems } from "../../../services/planService";

export function useAddPlanItemsMutation(userId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (moduleIds: number[]) => addPlanItems(userId, moduleIds),
    onSuccess: (plan) => {
      queryClient.setQueryData(["users", userId, "plan"], plan);
    },
  });
}
