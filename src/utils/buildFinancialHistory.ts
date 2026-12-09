import { getNetAssets, getLiabilitiesAssetsRatio, getAmountPerFte, getRevenueBalance } from "./financialCalculations.ts";
import { SUPPORTED_YEARS } from "../config/reportingYears.ts";
import { getFinancialTotals } from "./getFinancialTotals.ts";
import { getRevenueCoverageBreakdown } from "./getRevenueCoverageBreakdown.ts";
import { normalizeReportedValue } from "./normalizeReportedValue.ts";

const HISTORICAL_PREVIEW_YEARS = 4;

// The Explorer preview covers the latest supported years, independently of the profile year.
export function getHistoricalYears(
  years: readonly number[] = SUPPORTED_YEARS,
): number[] {
  return [...new Set(years)]
    .sort((a, b) => a - b)
    .slice(-HISTORICAL_PREVIEW_YEARS);
}

export function buildFinancialHistory(
  years: readonly number[],
  records: Readonly<
    Partial<
      Record<
        number,
        {
          rev_total_current?: unknown;
          exp_total_current?: unknown;
          assets?: unknown;
          liabilities?: unknown;
          rep_fte?: unknown;
        } | null
      >
    >
  >,
) {
  // Retain every requested year on the time axis, even without a record.
  // Nulls create gaps; zero is a legitimate reported financial amount.
  return [...new Set(years)]
    .sort((a, b) => a - b)
    .map((year) => {
      const record = records[year];
      const { revenue, expenses } = getFinancialTotals(record);
      const coverage = getRevenueCoverageBreakdown(revenue, expenses);
      const assets = normalizeReportedValue(record?.assets);
      const liabilities = normalizeReportedValue(record?.liabilities);
      const reportedFte = normalizeReportedValue(record?.rep_fte);
      const fte = reportedFte !== null && reportedFte > 0 ? reportedFte : null;
      return {
        year,
        assets,
        liabilities,
        netAssets: getNetAssets(assets, liabilities),
        liabilitiesAssetsRatio: getLiabilitiesAssetsRatio(liabilities, assets),
        fte,
        revenuePerFte: getAmountPerFte(revenue, fte),
        expensesPerFte: getAmountPerFte(expenses, fte),
        revenue,
        expenses,
        balance: getRevenueBalance(revenue, expenses),
        ratio: coverage ? coverage.expenseShare * 100 : null,
        available: record != null,
      };
    });
}
