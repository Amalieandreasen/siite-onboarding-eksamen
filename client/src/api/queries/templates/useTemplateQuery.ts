import { useQuery } from "@tanstack/react-query";
import { getTemplate } from "../../../services/templateService";

export function useTemplateQuery(id: number) {
  return useQuery({
    queryKey: ["templates", id],
    queryFn: () => getTemplate(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
