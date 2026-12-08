import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSystem, updateSystem } from "../../../services/systemService";
import type { SystemInput } from "../../../types/system";

export function useSaveSystemMutation(id: number | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SystemInput) =>
      id === null ? createSystem(input) : updateSystem(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["systems"] });
    },
  });
}
