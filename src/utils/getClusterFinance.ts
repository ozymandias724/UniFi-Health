import { getRevenueCoverageGradeColor } from "./revenueCoverageRating.ts";

export function getClusterFinance(
  ratios: readonly (number | null)[],
) {
  let deficitCount = 0;
  let validCount = 0;

  for (const ratio of ratios) {
    if (
      ratio === null ||
      !Number.isFinite(ratio) ||
      ratio < 0
    ) {
      continue;
    }

    validCount++;

    if (ratio < 100) {
      deficitCount++;
    }
  }

  const deficitPercentage =
    validCount > 0
      ? (deficitCount / validCount) * 100
      : null;

  const color =
    deficitPercentage === null
      ? getRevenueCoverageGradeColor("N/A")
      : deficitPercentage >= 80
        ? getRevenueCoverageGradeColor("F")
        : deficitPercentage >= 60
          ? getRevenueCoverageGradeColor("D")
          : deficitPercentage >= 40
            ? getRevenueCoverageGradeColor("C")
            : deficitPercentage >= 20
              ? getRevenueCoverageGradeColor("B")
              : getRevenueCoverageGradeColor("A");

  return {
    validCount,
    deficitCount,
    deficitPercentage,
    color,
  };
}
