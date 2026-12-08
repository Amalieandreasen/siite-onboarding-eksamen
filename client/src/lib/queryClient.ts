import { QueryClient } from "@tanstack/react-query";
import { APIError } from "./api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data regnes som friske i et minut og hentes ikke igen imens
      staleTime: 60_000,
      // 4xx-fejl (fx 403, 404) prøves ikke igen, for svaret bliver det samme.
      // Netværks- og serverfejl prøves op til to gange mere
      retry: (failureCount, error) => {
        if (
          error instanceof APIError &&
          error.status >= 400 &&
          error.status < 500
        ) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});
