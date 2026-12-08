import { useQuery } from "@tanstack/react-query";
import { getQuiz } from "../../../services/moduleService";

// Hvert kald trækker nye spørgsmål på serveren og overskriver dem i sessionen.
// Derfor må quizzen ikke hentes igen af sig selv, fx når fanen får fokus,
// for så passer svarene ikke længere til de spørgsmål, serveren husker.
export function useQuizQuery(moduleId: number) {
  return useQuery({
    queryKey: ["modules", moduleId, "quiz"],
    queryFn: () => getQuiz(moduleId),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
