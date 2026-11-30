import { useEffect, useMemo, useState } from "react";
import { fetchUniversityDirectory, fetchFinanceSummaries } from "../services/universityData";
import type { UniversityFinanceSummary } from "../types/finance";
import type { University } from "../types/university";
import type { ComparisonSelection } from "../types/comparison";

interface DirectoryResult {
  year: number;
  universities: University[];
  error: boolean;
}

interface FinanceResult {
  finances: UniversityFinanceSummary[];
  error: boolean;
}

export function useComparisonUniversities(selections: ComparisonSelection[]) {
  const yearsKey = [...new Set(selections.map(({ year }) => year))]
    .sort((a, b) => a - b)
    .join(",");

  const [directories, setDirectories] = useState<
    Record<number, DirectoryResult>
  >({});

  const [financeSummaries, setFinanceSummaries] = useState<
    Record<number, FinanceResult>
  >({});

  useEffect(() => {
    if (!yearsKey) return;

    const controller = new AbortController();
    const years = yearsKey.split(",").map(Number);

    for (const year of years) {
      fetchUniversityDirectory(year, controller.signal)
        .then((universities) => {
          if (controller.signal.aborted) return;

          setDirectories((previous) => ({
            ...previous,
            [year]: { year, universities, error: false },
          }));
        })
        .catch(() => {
          if (controller.signal.aborted) return;

          setDirectories((previous) => ({
            ...previous,
            [year]: { year, universities: [], error: true },
          }));
        });
      fetchFinanceSummaries(year, controller.signal)
        .then((finances) => {
          if (controller.signal.aborted) return;

          setFinanceSummaries((previous) => ({
            ...previous,
            [year]: { finances, error: false },
          }));
        })
        .catch(() => {
          if (controller.signal.aborted) return;

          setFinanceSummaries((previous) => ({
            ...previous,
            [year]: { finances: [], error: true },
          }));
        });
    }

    return () => controller.abort();
  }, [yearsKey]);

  return useMemo(
    () =>
      selections.map((selection) => {
        const directory = directories[selection.year];

        const financeSummary = financeSummaries[selection.year];

        return {
          selection,
          university:
            directory?.universities.find(
              (university) => university.unitid === selection.unitid,
            ) ?? null,
          finances:
            financeSummary?.finances.find(
              (finance) => finance.unitid === selection.unitid,
            ) ?? null,
          isFinanceLoading: !financeSummary,
          financeError: financeSummary?.error ?? false,
          isLoading: !directory,
          error: directory?.error ?? false,
        };
      }),
    [selections, directories, financeSummaries],
  );
}
