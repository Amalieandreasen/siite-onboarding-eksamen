import { useMutation } from "@tanstack/react-query";
import { resendInvitation } from "../../../services/userService";

export function useResendInvitationMutation() {
  return useMutation({
    mutationFn: resendInvitation,
  });
}
