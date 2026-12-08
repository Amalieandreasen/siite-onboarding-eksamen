import { useQuery } from "@tanstack/react-query";
import { getUser } from "../../../services/userService";

export function useUserQuery(id: number) {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => getUser(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
