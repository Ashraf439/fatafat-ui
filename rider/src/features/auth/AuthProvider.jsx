import { createContext, use, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi, queryKeys } from "@/api/rider";
import { ApiError } from "@/lib/http";

const RIDER_ROLE = "RIDER";
const AuthContext = createContext(null);

/**
 * Cookie-session auth: the backend keeps the tokens in httpOnly cookies, so the app only
 * tracks "who am I" (GET /api/auth/me). Non-rider accounts are signed straight back out.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const { data: me = null, isPending } = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    staleTime: Infinity,
    retry: false,
  });

  const user = me?.roles?.includes(RIDER_ROLE) ? me : null;

  const login = useCallback(
    async (email, password) => {
      const result = await authApi.login(email, password);
      const account = result?.account;
      if (!account?.roles?.includes(RIDER_ROLE)) {
        await authApi.logout().catch(() => {});
        throw new ApiError("This app is for delivery partners. Use the customer or restaurant app for that account.", 403);
      }
      queryClient.removeQueries({ queryKey: ["rider"] });
      queryClient.setQueryData(queryKeys.me, account);
      return account;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    queryClient.setQueryData(queryKeys.me, null);
    queryClient.removeQueries({ queryKey: ["rider"] });
  }, [queryClient]);

  const value = useMemo(
    () => ({ user, isLoading: isPending, isAuthenticated: Boolean(user), login, logout }),
    [user, isPending, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
