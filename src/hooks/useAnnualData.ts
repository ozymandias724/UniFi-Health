import { useQueries } from "@tanstack/react-query";
import type { DataResult } from "../types/dataResult";

type AnnualFetcher<T> = (year: number, signal: AbortSignal) => Promise<T>;
type AnnualResults<T> = Partial<Record<number, DataResult<T>>>;
type AnnualDataset = "directory" | "finance-summaries";

export function useAnnualData<T>(
  years: readonly number[],
  dataset: AnnualDataset,
  fetcher: AnnualFetcher<T>,
): AnnualResults<T> {
  const requestedYears = [...new Set(years)].sort((a, b) => a - b);

  // Cache complete annual datasets, not individual institutions. Identical
  // keys share data and in-flight requests across pages and hook instances.
  return useQueries({
    queries: requestedYears.map((year) => ({
      queryKey: ["annual", dataset, year],
      queryFn: ({ signal }) => fetcher(year, signal),
    })),
    // Preserve the application's existing request-state contract. Query's
    // combine also structurally shares results when their contents are unchanged.
    combine: (queries): AnnualResults<T> => {
      const results: AnnualResults<T> = {};
      queries.forEach((query, index) => {
        const year = requestedYears[index];
        if (year === undefined) return;
        if (query.isSuccess) {
          results[year] = { status: "success", data: query.data };
        } else if (query.isError) {
          results[year] = { status: "error", error: query.error };
        } else {
          results[year] = { status: "loading" };
        }
      });
      return results;
    },
  });
}
