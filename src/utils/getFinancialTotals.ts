import { normalizeReportedValue } from "./normalizeReportedValue.ts";

// Current totals are the canonical measures used by application visualizations.
// Preserve signed amounts and zero; do not substitute broader reporting totals.
export function getFinancialTotals(
  record:
    | {
        rev_total_current?: unknown;
        exp_total_current?: unknown;
      }
    | null
    | undefined,
) {
  return {
    revenue: normalizeReportedValue(record?.rev_total_current),
    expenses: normalizeReportedValue(record?.exp_total_current),
  };
}
