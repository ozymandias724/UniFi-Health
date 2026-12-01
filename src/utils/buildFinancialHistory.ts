import { MAX_COMPARISON_SELECTIONS } from "../config/comparison.ts";
import { SUPPORTED_YEARS } from "../config/reportingYears.ts";
import { getFinancialTotals } from "./getFinancialTotals.ts";
import { getRevenueCoverage } from "./getRevenueCoverage.ts";

// Keep the preview compatible with Compare, independently of the profile year.
export function getHistoricalYears(
  years: readonly number[] = SUPPORTED_YEARS,
): number[] {
  return [...new Set(years)].sort((a, b) => a - b).slice(-MAX_COMPARISON_SELECTIONS);
}

export function buildFinancialHistory(
  years: readonly number[],
  records: Readonly<Partial<Record<number, {
    rev_total_current?: unknown;
    exp_total_current?: unknown;
  } | null>>>,
) {
  // Retain every requested year on the time axis, even without a record.
  // Nulls create gaps; zero is a legitimate reported financial amount.
  return [...new Set(years)].sort((a, b) => a - b).map((year) => {
    const record = records[year];
    const { revenue, expenses } = getFinancialTotals(record);
    const coverage = getRevenueCoverage(revenue, expenses);
    const difference = revenue !== null && expenses !== null ? revenue - expenses : null;
    return {
      year,
      revenue,
      expenses,
      balance: difference !== null && Number.isFinite(difference) ? difference : null,
      ratio: coverage ? coverage.expenseShare * 100 : null,
      available: record != null,
    };
  });
}
