import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveProgress } from "../../../services/moduleService";

export function useSaveProgressMutation(moduleId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (step: number) => saveProgress(moduleId, step),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans", "me"] });
    },
  });
}
