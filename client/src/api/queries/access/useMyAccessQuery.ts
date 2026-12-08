import { useQuery } from "@tanstack/react-query";
import { getMyAccess } from "../../../services/accessService";

export function useMyAccessQuery() {
  return useQuery({
    queryKey: ["access", "me"],
    queryFn: getMyAccess,
  });
}
