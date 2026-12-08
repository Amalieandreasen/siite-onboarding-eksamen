import { useMutation } from "@tanstack/react-query";
import { acceptInvitation } from "../../../services/authService";

export function useAcceptInvitationMutation() {
  return useMutation({
    mutationFn: acceptInvitation,
  });
}
