import { useQuery } from "@tanstack/react-query";
import { fetchUniversityFinances } from "../services/universityData";

import type { FinanceRecord } from "../types/finance";
import type { DataResult } from "../types/dataResult";

export function useUniversityFinances(
  unitid: number | null,
  year: number,
): DataResult<FinanceRecord | null> {
  const query = useQuery({
    queryKey: ["university-finances", unitid, year],
    enabled: unitid !== null,
    queryFn: ({ signal }) => {
      if (unitid === null) {
        throw new Error("An institution must be selected.");
      }
      return fetchUniversityFinances(unitid, year, signal);
    },
    // Detailed API records can change independently of published snapshots.
    staleTime: 5 * 60 * 1000,
  });

  if (unitid === null) return { status: "idle" };
  // Keep cached data visible during background refreshes, even if one fails.
  if (query.data !== undefined) return { status: "success", data: query.data };
  if (query.isError) return { status: "error", error: query.error };
  return { status: "loading" };
}
