import { useQuery } from "@tanstack/react-query";
import { getModule } from "../../../services/moduleService";

export function useModuleQuery(id: number) {
  return useQuery({
    queryKey: ["modules", id],
    queryFn: () => getModule(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
