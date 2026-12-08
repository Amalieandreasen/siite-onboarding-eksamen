import { useQuery } from "@tanstack/react-query";
import { getInvitation } from "../../../services/authService";

export function useInvitationQuery(token: string) {
  return useQuery({
    queryKey: ["auth", "invitation", token],
    queryFn: () => getInvitation(token),
    enabled: token !== "",
    retry: false,
  });
}
