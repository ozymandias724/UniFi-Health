import { QueryClient } from "@tanstack/react-query";

// Published annual datasets are snapshots. Reuse them during navigation,
// but release unused datasets after 15 minutes to bound cache retention.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: 15 * 60 * 1000,
      // Preserve the existing immediate error behavior for this migration.
      retry: false,
    },
  },
});
