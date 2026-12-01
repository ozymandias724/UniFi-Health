import { useMemo } from "react";
import { useAnnualData } from "./useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildFinancialHistory, getHistoricalYears } from "../utils/buildFinancialHistory";
import type { UniversityFinanceSummary } from "../types/finance";

// The reporting-year selector is deliberately not an input. The preview
// always covers the latest supported years, not a rolling profile-year window.
const HISTORY_YEARS = getHistoricalYears();

export function useFinancialHistory(unitid: number) {
  // Fetch published summaries, not detailed API records. Annual datasets remain
  // shared through the query cache across institution changes and route navigation.
  const results = useAnnualData(HISTORY_YEARS, "finance-summaries", fetchFinanceSummaries);

  return useMemo(() => {
    const records: Partial<Record<number, UniversityFinanceSummary | null>> = {};
    const loadingYears: number[] = [];
    const failedYears: number[] = [];
    const missingYears: number[] = [];

    for (const year of HISTORY_YEARS) {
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
      years: HISTORY_YEARS,
      rows: buildFinancialHistory(HISTORY_YEARS, records),
      loadingYears,
      failedYears,
      missingYears,
    };
  }, [results, unitid]);
}
