import { useQuery } from "@tanstack/react-query";
import { getTemplateItems } from "../../../services/offboardingService";

export function useTemplateItemsQuery() {
  return useQuery({
    queryKey: ["offboarding", "template"],
    queryFn: getTemplateItems,
  });
}
