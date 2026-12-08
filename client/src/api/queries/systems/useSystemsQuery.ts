import { useQuery } from "@tanstack/react-query";
import { getSystems } from "../../../services/systemService";

export function useSystemsQuery() {
  return useQuery({
    queryKey: ["systems"],
    queryFn: getSystems,
  });
}
