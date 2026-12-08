import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitQuiz } from "../../../services/moduleService";
import type { QuizAnswer } from "../../../types/module";

export function useSubmitQuizMutation(moduleId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (answers: QuizAnswer[]) => submitQuiz(moduleId, answers),
    onSuccess: () => {
      // Serveren har glemt de trukne spørgsmål. Quizzen markeres som forældet,
      // men hentes først igen, når den åbnes næste gang
      queryClient.invalidateQueries({
        queryKey: ["modules", moduleId, "quiz"],
        refetchType: "none",
      });
      queryClient.invalidateQueries({ queryKey: ["plans", "me"] });
    },
  });
}
