import { getFinancialTotals } from "./getFinancialTotals.ts";
import type { FinanceRecord, UniversityFinanceSummary } from "../types/finance";
import type { FinanceChartRow } from "../types/financeChart";

function finite(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function buildFinanceChartRow(
  name: string,
  finances: FinanceRecord | UniversityFinanceSummary,
): FinanceChartRow {
  const fte = finite(finances.rep_fte);
  return {
    id: `${finances.unitid}:${finances.year}`,
    name: `${name} (${finances.year})`,
    ...getFinancialTotals(finances),
    assets: finite(finances.assets),
    liabilities: finite(finances.liabilities),
    fte: fte !== null && fte > 0 ? fte : null,
  };
}
