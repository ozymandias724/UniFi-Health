import { useEffect, useState } from "react";
import { fetchFinanceSummaries } from "../services/universityData";

import type { UniversityFinanceSummary } from "../types/finance";
import type { DataResult } from "../types/dataResult";

interface FinanceSummariesResult {
  year: number;
  result: DataResult<UniversityFinanceSummary[]>;
}

export function useFinanceSummaries(
  year: number,
): DataResult<UniversityFinanceSummary[]> {
  const [summaries, setSummaries] = useState<FinanceSummariesResult | null>(
    null,
  );

  // Fetch financial summaries for the requested reporting year.
  useEffect(() => {
    const controller = new AbortController();

    fetchFinanceSummaries(year, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setSummaries({
          year,
          result: { status: "success", data },
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setSummaries({
          year,
          result: {
            status: "error",
            error: error instanceof Error ? error : new Error(String(error)),
          },
        });
      });

    return () => controller.abort();
  }, [year]);

  // Only expose results belonging to the requested year.
  return summaries?.year === year ? summaries.result : { status: "loading" };
}
