import { useMemo } from "react";
import { useAnnualData } from "./useAnnualData";
import {
  fetchUniversityDirectory,
  fetchFinanceSummaries,
} from "../services/universityData";

import type {
  ComparisonSelection,
  ComparisonResult,
} from "../types/comparison";
import type { DataResult } from "../types/dataResult";

function resolveInstitution<T extends { unitid: number }>(
  result: DataResult<T[]> | undefined,
  unitid: number,
): DataResult<T | null> {
  if (!result) {
    return { status: "loading" };
  }

  if (result.status !== "success") {
    return result;
  }

  return {
    status: "success",
    data: result.data.find((record) => record.unitid === unitid) ?? null,
  };
}

export function useComparisonUniversities(
  selections: ComparisonSelection[],
): ComparisonResult[] {
  const years = selections.map(({ year }) => year);

  const directories = useAnnualData(years, "directory", fetchUniversityDirectory);
  const summaries = useAnnualData(years, "finance-summaries", fetchFinanceSummaries);

  return useMemo(
    () =>
      selections.map((selection) => ({
        selection,
        university: resolveInstitution(
          directories[selection.year],
          selection.unitid,
        ),
        finances: resolveInstitution(
          summaries[selection.year],
          selection.unitid,
        ),
      })),
    [selections, directories, summaries],
  );
}
