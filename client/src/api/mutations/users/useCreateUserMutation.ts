import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createUser } from "../../../services/userService";

export function useCreateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}
