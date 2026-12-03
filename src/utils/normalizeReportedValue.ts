// Existing summary policy for reported source values, not calculated metrics.
export function normalizeReportedValue(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value !== -1 &&
    value !== -2 &&
    value !== -3
    ? value
    : null;
}
