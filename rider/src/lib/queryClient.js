import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      // Riders switch apps constantly (maps, calls); coming back should show fresh job state.
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => (error?.status === 0 || error?.status >= 500) && failureCount < 2,
    },
    mutations: { retry: false },
  },
});
