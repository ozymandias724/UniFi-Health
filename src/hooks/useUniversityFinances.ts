import { useEffect, useState } from "react";
import { fetchUniversityFinances } from "../services/universityData";

import type { FinanceRecord } from "../types/finance";
import type { DataResult } from "../types/dataResult";

interface FinanceResult {
  unitid: number;
  year: number;
  result: DataResult<FinanceRecord | null>;
}

export function useUniversityFinances(
  unitid: number | null,
  year: number,
): DataResult<FinanceRecord | null> {
  const [finances, setFinances] = useState<FinanceResult | null>(null);

  // Fetch detailed financial data for the selected institution and year.
  useEffect(() => {
    if (unitid === null) return;

    const controller = new AbortController();

    fetchUniversityFinances(unitid, year, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;

        setFinances({
          unitid,
          year,
          result: { status: "success", data },
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        setFinances({
          unitid,
          year,
          result: {
            status: "error",
            error: error instanceof Error ? error : new Error(String(error)),
          },
        });
      });

    return () => controller.abort();
  }, [unitid, year]);

  if (unitid === null) {
    return { status: "idle" };
  }

  // Only expose results matching the requested institution and year.
  return finances?.unitid === unitid && finances.year === year
    ? finances.result
    : { status: "loading" };
}
