import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../../../services/userService";

export function useUsersQuery() {
  return useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });
}
