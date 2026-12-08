import { useQuery } from "@tanstack/react-query";
import { getTemplates } from "../../../services/templateService";

export function useTemplatesQuery() {
  return useQuery({
    queryKey: ["templates", "list"],
    queryFn: getTemplates,
    staleTime: 5 * 60_000,
  });
}
