import { useAnnualData } from "./useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";

import type { UniversityFinanceSummary } from "../types/finance";
import type { DataResult } from "../types/dataResult";

export function useFinanceSummaries(
  year: number,
): DataResult<UniversityFinanceSummary[]> {
  const results = useAnnualData([year], "finance-summaries", fetchFinanceSummaries);

  return results[year] ?? { status: "loading" };
}
