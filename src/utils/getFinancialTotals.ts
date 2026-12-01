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
  const normalize = (value: unknown): number | null =>
    typeof value === "number" &&
    Number.isFinite(value) &&
    value !== -1 &&
    value !== -2 &&
    value !== -3
      ? value
      : null;

  return {
    revenue: normalize(record?.rev_total_current),
    expenses: normalize(record?.exp_total_current),
  };
}
