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

function finite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function reportedAmount(value: unknown): number | null {
  return value === -1 || value === -2 || value === -3 ? null : finite(value);
}

export function buildFinancialHistory(
  years: readonly number[],
  records: Readonly<Partial<Record<number, {
    rev_total_current?: unknown;
    exp_total_current?: unknown;
    assets?: unknown;
    liabilities?: unknown;
    rep_fte?: unknown;
  } | null>>>,
) {
  // Retain every requested year on the time axis, even without a record.
  // Nulls create gaps; zero is a legitimate reported financial amount.
  return [...new Set(years)].sort((a, b) => a - b).map((year) => {
    const record = records[year];
    const { revenue, expenses } = getFinancialTotals(record);
    const coverage = getRevenueCoverage(revenue, expenses);
    const difference = revenue !== null && expenses !== null ? revenue - expenses : null;
    const assets = reportedAmount(record?.assets);
    const liabilities = reportedAmount(record?.liabilities);
    const reportedFte = reportedAmount(record?.rep_fte);
    const fte = reportedFte !== null && reportedFte > 0 ? reportedFte : null;
    return {
      year,
      assets,
      liabilities,
      netAssets: assets !== null && liabilities !== null ? finite(assets - liabilities) : null,
      liabilitiesAssetsRatio: assets !== null && assets > 0 && liabilities !== null && liabilities >= 0
        ? finite(liabilities / assets * 100) : null,
      fte,
      revenuePerFte: fte !== null && revenue !== null ? finite(revenue / fte) : null,
      expensesPerFte: fte !== null && expenses !== null ? finite(expenses / fte) : null,
      revenue,
      expenses,
      balance: difference !== null && Number.isFinite(difference) ? difference : null,
      ratio: coverage ? coverage.expenseShare * 100 : null,
      available: record != null,
    };
  });
}
