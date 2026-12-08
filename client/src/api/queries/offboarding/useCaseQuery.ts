import { useQuery } from "@tanstack/react-query";
import { getCase } from "../../../services/offboardingService";

export function useCaseQuery(id: number) {
  return useQuery({
    queryKey: ["offboarding", "cases", id],
    queryFn: () => getCase(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
