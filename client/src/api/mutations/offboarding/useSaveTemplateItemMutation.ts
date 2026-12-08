import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createTemplateItem,
  updateTemplateItem,
} from "../../../services/offboardingService";
import type { OffboardingTemplateItemInput } from "../../../types/offboarding";

export function useSaveTemplateItemMutation(id: number | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: OffboardingTemplateItemInput) =>
      id === null ? createTemplateItem(input) : updateTemplateItem(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["offboarding", "template"] }),
  });
}
