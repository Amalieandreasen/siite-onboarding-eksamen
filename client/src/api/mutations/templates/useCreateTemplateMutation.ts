import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTemplate } from "../../../services/templateService";

export function useCreateTemplateMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTemplate,
    onSuccess: (template) => {
      queryClient.setQueryData(["templates", template.id], template);
      queryClient.invalidateQueries({ queryKey: ["templates", "list"] });
    },
  });
}
