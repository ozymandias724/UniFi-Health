import type { buildFinancialHistory } from "./buildFinancialHistory.ts";

type HistoryRow = ReturnType<typeof buildFinancialHistory>[number];
export type HistoricalMetric = Exclude<keyof HistoryRow, "year" | "available">;

// One row per reporting year, with stable institution IDs as chart series keys.
export function buildComparativeHistory(
  years: readonly number[],
  histories: ReadonlyMap<number, readonly HistoryRow[]>,
  metric: HistoricalMetric,
): Array<{ year: number } & Record<string, number | null>> {
  const indexed = [...histories].map(([id, rows]) =>
    [id, new Map(rows.map((row) => [row.year, row]))] as const,
  );
  return [...new Set(years)].sort((a, b) => a - b).map((year) => {
    const point: { year: number } & Record<string, number | null> = { year };
    for (const [id, rows] of indexed) {
      const row = rows.get(year);
      point[String(id)] = row?.available ? row[metric] : null;
    }
    return point;
  });
}

// Only successfully retrieved years can be classified as missing reports.
export function getMissingReportingYears(
  rows: readonly HistoryRow[],
  loadingYears: readonly number[],
  failedYears: readonly number[],
): number[] {
  const unresolved = new Set([...loadingYears, ...failedYears]);
  return rows.filter((row) => !row.available && !unresolved.has(row.year))
    .map((row) => row.year);
}
