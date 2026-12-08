import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createDepartment,
  updateDepartment,
} from "../../../services/departmentService";
import type { DepartmentInput } from "../../../types/department";

export function useSaveDepartmentMutation(id: number | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DepartmentInput) =>
      id === null ? createDepartment(input) : updateDepartment(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
