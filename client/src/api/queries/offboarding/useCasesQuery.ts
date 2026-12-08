import { useQuery } from "@tanstack/react-query";
import { getCases } from "../../../services/offboardingService";

export function useCasesQuery() {
  return useQuery({
    queryKey: ["offboarding", "cases"],
    queryFn: getCases,
  });
}
