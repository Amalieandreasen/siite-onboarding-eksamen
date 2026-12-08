import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resetPassword } from "../../../services/authService";

export function useResetPasswordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null);
    },
  });
}
