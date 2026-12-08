import { useQuery } from "@tanstack/react-query";
import { getColleagues } from "../../../services/userService";

export function useColleaguesQuery() {
  return useQuery({
    queryKey: ["users", "colleagues"],
    queryFn: getColleagues,
  });
}
