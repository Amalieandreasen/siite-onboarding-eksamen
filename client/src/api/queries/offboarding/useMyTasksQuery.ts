import { useQuery } from "@tanstack/react-query";
import { getMyTasks } from "../../../services/offboardingService";

export function useMyTasksQuery() {
  return useQuery({
    queryKey: ["offboarding", "tasks", "me"],
    queryFn: getMyTasks,
  });
}
