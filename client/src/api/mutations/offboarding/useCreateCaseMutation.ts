import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCase } from "../../../services/offboardingService";

export function useCreateCaseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCase,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["offboarding", "cases"],
      }),
  });
}
