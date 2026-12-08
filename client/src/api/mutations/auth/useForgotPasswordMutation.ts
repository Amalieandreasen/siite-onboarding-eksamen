import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "../../../services/authService";

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: forgotPassword,
  });
}
