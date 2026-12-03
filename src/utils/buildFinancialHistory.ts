import { SUPPORTED_YEARS } from "../config/reportingYears.ts";
import { getFinancialTotals } from "./getFinancialTotals.ts";
import { getRevenueCoverage } from "./getRevenueCoverage.ts";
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

function finite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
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
      const coverage = getRevenueCoverage(revenue, expenses);
      const difference =
        revenue !== null && expenses !== null ? revenue - expenses : null;
      const assets = normalizeReportedValue(record?.assets);
      const liabilities = normalizeReportedValue(record?.liabilities);
      const reportedFte = normalizeReportedValue(record?.rep_fte);
      const fte = reportedFte !== null && reportedFte > 0 ? reportedFte : null;
      return {
        year,
        assets,
        liabilities,
        netAssets:
          assets !== null && liabilities !== null
            ? finite(assets - liabilities)
            : null,
        liabilitiesAssetsRatio:
          assets !== null &&
          assets > 0 &&
          liabilities !== null &&
          liabilities >= 0
            ? finite((liabilities / assets) * 100)
            : null,
        fte,
        revenuePerFte:
          fte !== null && revenue !== null ? finite(revenue / fte) : null,
        expensesPerFte:
          fte !== null && expenses !== null ? finite(expenses / fte) : null,
        revenue,
        expenses,
        balance:
          difference !== null && Number.isFinite(difference)
            ? difference
            : null,
        ratio: coverage ? coverage.expenseShare * 100 : null,
        available: record != null,
      };
    });
}
