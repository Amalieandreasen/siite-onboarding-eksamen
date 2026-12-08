import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTask } from "../../../services/offboardingService";
import type { UpdateTaskInput } from "../../../types/offboarding";

export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateTaskInput }) =>
      updateTask(id, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["offboarding", "cases"] }),
        queryClient.invalidateQueries({ queryKey: ["offboarding", "tasks"] }),
      ]),
  });
}
