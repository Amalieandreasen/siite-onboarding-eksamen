import { useMutation, useQueryClient } from "@tanstack/react-query";
import { closeCase } from "../../../services/offboardingService";

export function useCloseCaseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: closeCase,
    onSuccess: () =>
      Promise.all([
        // Sagen og listen (closedAt)
        queryClient.invalidateQueries({ queryKey: ["offboarding", "cases"] }),
        // My tasks viser kun åbne sager
        queryClient.invalidateQueries({ queryKey: ["offboarding", "tasks"] }),
        // Status bliver "offboarded" ved leaving
        queryClient.invalidateQueries({ queryKey: ["users"] }),
      ]),
  });
}
