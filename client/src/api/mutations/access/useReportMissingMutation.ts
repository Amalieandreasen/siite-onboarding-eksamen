import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reportMissing } from "../../../services/accessService";

export function useReportMissingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (systemId: number) => reportMissing(systemId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["access", "me"] }),
  });
}
