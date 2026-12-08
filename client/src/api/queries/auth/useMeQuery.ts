import { useQuery } from "@tanstack/react-query";
import { APIError } from "../../../lib/api";
import { getMe } from "../../../services/authService";
import type { User } from "../../../types/auth";

// Den indloggede bruger. 401 er ikke en fejl her, men betyder "ikke logget ind" (null),
// så ProtectedRoute kan sende brugeren til login
export function useMeQuery() {
  return useQuery<User | null>({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        return await getMe();
      } catch (error) {
        if (error instanceof APIError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: 5 * 60_000,
  });
}
