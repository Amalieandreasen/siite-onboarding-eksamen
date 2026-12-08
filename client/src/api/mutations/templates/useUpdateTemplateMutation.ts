import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTemplate } from "../../../services/templateService";
import type { TemplateInput } from "../../../types/template";

export function useUpdateTemplateMutation(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TemplateInput) => updateTemplate(id, input),
    onSuccess: (template) => {
      queryClient.setQueryData(["templates", id], template);
      queryClient.invalidateQueries({ queryKey: ["templates", "list"] });
    },
  });
}
