import { getRevenueCoverageRatio } from "./getRevenueCoverageRatio.ts";

// Ordered from best to worst. Thresholds use unrounded revenue / expenses × 100.
// Annual revenue coverage only, not an overall institutional health score.
export const REVENUE_COVERAGE_RATINGS = [
  { grade: "A", minRatio: 120, color: "#16a34a" },
  { grade: "B", minRatio: 105, color: "#84cc16" },
  { grade: "C", minRatio: 95, color: "#eab308" },
  { grade: "D", minRatio: 80, color: "#f97316" },
  { grade: "F", minRatio: 0, color: "#dc2626" },
] as const;

const unavailableRating = { grade: "N/A", color: "#94a3b8" } as const;
export type RevenueCoverageGrade = typeof REVENUE_COVERAGE_RATINGS[number]["grade"];
export type RevenueCoverageRatingGrade = RevenueCoverageGrade | "N/A";
export const REVENUE_COVERAGE_GRADES = REVENUE_COVERAGE_RATINGS.map(rating => rating.grade);
export const REVENUE_COVERAGE_ALL_GRADES = [...REVENUE_COVERAGE_GRADES, unavailableRating.grade];

export function getRevenueCoverageGradeColor(grade: RevenueCoverageRatingGrade): string {
  return REVENUE_COVERAGE_RATINGS.find(rating => rating.grade === grade)?.color ?? unavailableRating.color;
}

export function getRevenueCoverageRating(revenue: number | null, expenses: number | null): { grade: RevenueCoverageRatingGrade; color: string } {
  const ratio = getRevenueCoverageRatio(revenue, expenses);
  if (ratio === null || revenue === null || revenue <= 0) {
    return { ...unavailableRating };
  }
  const rating = REVENUE_COVERAGE_RATINGS.find(candidate => ratio >= candidate.minRatio);
  return rating ? { grade: rating.grade, color: rating.color } : { ...unavailableRating };
}
