import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reorderPlan } from "../../../services/planService";
import type { PlanView } from "../../../types/plan";

// Gemmer en ny rækkefølge med optimistisk opdatering: listen flyttes med det samme på skærmen
// og sættes tilbage, hvis serveren afviser
export function useReorderPlanMutation(userId: number) {
  const queryClient = useQueryClient();
  const queryKey = ["users", userId, "plan"];

  return useMutation({
    mutationFn: (planItemIds: number[]) => reorderPlan(userId, planItemIds),
    onMutate: async (planItemIds) => {
      // Stopper igangværende hentninger af planen, så de ikke overskriver den nye rækkefølge
      await queryClient.cancelQueries({ queryKey });
      // Den gamle plan gemmes, så den kan sættes tilbage ved fejl
      const previous = queryClient.getQueryData<PlanView | null>(queryKey);
      if (previous) {
        const byId = new Map(
          previous.items.map((item) => [item.planItemId, item]),
        );
        queryClient.setQueryData<PlanView>(queryKey, {
          ...previous,
          items: planItemIds.map((id) => byId.get(id)!),
        });
      }
      return { previous };
    },
    // Serveren afviste: den gamle rækkefølge sættes tilbage
    onError: (_error, _planItemIds, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    // Planen fra serveren bruges, så skærmen viser det, der faktisk er gemt
    onSuccess: (plan) => {
      queryClient.setQueryData(queryKey, plan);
    },
  });
}
