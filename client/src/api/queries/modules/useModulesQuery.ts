import { useQuery } from "@tanstack/react-query";
import { getModules } from "../../../services/moduleService";

export function useModulesQuery() {
  return useQuery({
    queryKey: ["modules", "list"],
    queryFn: getModules,
    staleTime: 5 * 60_000,
  });
}
