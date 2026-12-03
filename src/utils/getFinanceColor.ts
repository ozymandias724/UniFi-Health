import { getRevenueExpenseRatio } from "./getRevenueExpenseRatio.ts";

// Annual revenue coverage only, not an overall institutional health score.
// Preserve the original map thresholds on the unrounded revenue/expense ratio.
export function getRevenueCoverageRating(revenue: number | null, expenses: number | null) {
  const ratio = getRevenueExpenseRatio(revenue, expenses);
  if (ratio === null || revenue === null || revenue <= 0) {
    return { grade: "N/A", color: "#94a3b8" };
  }
  if (ratio >= 120) return { grade: "A", color: "#16a34a" };
  if (ratio >= 105) return { grade: "B", color: "#84cc16" };
  if (ratio >= 95) return { grade: "C", color: "#eab308" };
  if (ratio >= 80) return { grade: "D", color: "#f97316" };
  return { grade: "F", color: "#dc2626" };
}
