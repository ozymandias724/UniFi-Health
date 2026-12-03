import { normalizeReportedValue } from "./normalizeReportedValue.ts";
import { getFinancialTotals } from "./getFinancialTotals.ts";
import type { FinanceRecord, UniversityFinanceSummary } from "../types/finance.ts";
import type { FinanceChartRow } from "../types/financeChart.ts";

export function buildFinanceChartRow(
  name: string,
  finances: FinanceRecord | UniversityFinanceSummary,
): FinanceChartRow {
  const fte = normalizeReportedValue(finances.rep_fte);
  return {
    id: `${finances.unitid}:${finances.year}`,
    name: `${name} (${finances.year})`,
    ...getFinancialTotals(finances),
    assets: normalizeReportedValue(finances.assets),
    liabilities: normalizeReportedValue(finances.liabilities),
    fte: fte !== null && fte > 0 ? fte : null,
  };
}
