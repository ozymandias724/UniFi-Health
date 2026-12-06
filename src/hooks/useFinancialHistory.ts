import { getMissingReportingYears } from "../utils/buildComparativeHistory";
import { useMemo } from "react";
import { useAnnualData } from "./useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildFinancialHistory } from "../utils/buildFinancialHistory";
import type { UniversityFinanceSummary } from "../types/finance";

export function useInstitutionFinancialHistories(unitids: readonly number[], years: readonly number[]) {
  // Fetch published summaries, not detailed API records. Annual datasets remain
  // shared through the query cache across institution changes and route navigation.
  const results = useAnnualData(unitids.length === 0 ? [] : years, "finance-summaries", fetchFinanceSummaries);

  return useMemo(() => {
    const histories = new Map<number, ReturnType<typeof buildFinancialHistory>>();
    const recordsByInstitution = new Map<number, Partial<Record<number, UniversityFinanceSummary | null>>>(
      unitids.map((id) => [id, {}]),
    );
    const loadingYears: number[] = [];
    const failedYears: number[] = [];

    const requestedYears = unitids.length === 0 ? [] : [...new Set(years)].sort((a, b) => a - b);

    for (const year of requestedYears) {
      const result = results[year];
      if (!result || result.status === "loading" || result.status === "idle") {
        loadingYears.push(year);
      } else if (result.status === "error") {
        failedYears.push(year);
      } else if (result.status === "success") {
        for (const [id, records] of recordsByInstitution) {
          records[year] = result.data.find((item) => item.unitid === id) ?? null;
        }
      }
    }

    for (const [id, records] of recordsByInstitution) {
      histories.set(id, buildFinancialHistory(requestedYears, records));
    }

    return {
      years: requestedYears,
      histories,
      missingYearsByInstitution: new Map([...histories].map(([id, rows]) =>
        [id, getMissingReportingYears(rows, loadingYears, failedYears)] as const,
      )),
      loadingYears,
      failedYears,
    };
  }, [results, unitids, years]);
}

// Preserve the single-institution contract used by the Explorer preview.
export function useFinancialHistory(unitid: number | null, years: readonly number[]) {
  const unitids = useMemo(() => unitid === null ? [] : [unitid], [unitid]);
  const { histories, missingYearsByInstitution, ...status } = useInstitutionFinancialHistories(unitids, years);
  const rows = unitid === null ? [] : histories.get(unitid) ?? [];
  const missingYears = unitid === null ? [] : missingYearsByInstitution.get(unitid) ?? [];
  return { ...status, rows, missingYears };
}
