import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setAccess } from "../../../services/accessService";

export function useSetAccessMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      systemId,
      hasAccess,
    }: {
      systemId: number;
      hasAccess: boolean;
    }) => setAccess(systemId, { hasAccess }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["access", "me"] }),
  });
}
