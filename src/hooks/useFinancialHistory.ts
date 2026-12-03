import { useMemo } from "react";
import { useAnnualData } from "./useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildFinancialHistory } from "../utils/buildFinancialHistory";
import type { UniversityFinanceSummary } from "../types/finance";

export function useFinancialHistory(unitid: number | null, years: readonly number[]) {
  // Fetch published summaries, not detailed API records. Annual datasets remain
  // shared through the query cache across institution changes and route navigation.
  const results = useAnnualData(unitid === null ? [] : years, "finance-summaries", fetchFinanceSummaries);

  return useMemo(() => {
    const records: Partial<Record<number, UniversityFinanceSummary | null>> = {};
    const loadingYears: number[] = [];
    const failedYears: number[] = [];
    const missingYears: number[] = [];

    const requestedYears = unitid === null ? [] : [...new Set(years)].sort((a, b) => a - b);

    for (const year of requestedYears) {
      const result = results[year];
      if (!result || result.status === "loading" || result.status === "idle") {
        loadingYears.push(year);
      } else if (result.status === "error") {
        failedYears.push(year);
      } else if (result.status === "success") {
        const record = result.data.find((item) => item.unitid === unitid) ?? null;
        records[year] = record;
        if (!record) missingYears.push(year);
      }
    }

    return {
      years: requestedYears,
      rows: buildFinancialHistory(requestedYears, records),
      loadingYears,
      failedYears,
      missingYears,
    };
  }, [results, unitid, years]);
}
