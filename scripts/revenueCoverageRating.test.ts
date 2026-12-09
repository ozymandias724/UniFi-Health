import { test } from "node:test";
import assert from "node:assert/strict";
import { getRevenueCoverageRating, getRevenueCoverageGradeColor, REVENUE_COVERAGE_ALL_GRADES } from "../src/utils/revenueCoverageRating.ts";

test("preserves exact map classification boundaries", () => {
  for (const [revenue, grade] of [[120, "A"], [119.99, "B"], [105, "B"], [104.99, "C"], [95, "C"], [94.99, "D"], [80, "D"], [79.99, "F"]] as const) {
    assert.equal(getRevenueCoverageRating(revenue, 100).grade, grade);
  }
});
test("unavailable amounts are not failing grades", () => {
  for (const [revenue, expenses] of [[null, 100], [100, null], [0, 100], [100, 0], [-1, 100], [100, -1], [NaN, 100], [100, Infinity]]) {
    assert.deepEqual(getRevenueCoverageRating(revenue, expenses), { grade: "N/A", color: "#94a3b8" });
  }
});
test("known examples and marker colors", () => {
  assert.deepEqual(getRevenueCoverageRating(200, 145), { grade: "A", color: "#16a34a" });
  assert.deepEqual(getRevenueCoverageRating(100, 148), { grade: "F", color: "#dc2626" });
});

test("ratings and direct grade colors agree at and around each boundary", () => {
  for (const [threshold, above, below] of [[120, "A", "B"], [105, "B", "C"], [95, "C", "D"], [80, "D", "F"]] as const) {
    for (const [revenue, expected] of [[threshold - 0.01, below], [threshold, above], [threshold + 0.01, above]] as const) {
      assert.deepEqual(getRevenueCoverageRating(revenue, 100), { grade: expected, color: getRevenueCoverageGradeColor(expected) });
    }
  }
  assert.deepEqual(REVENUE_COVERAGE_ALL_GRADES, ["A", "B", "C", "D", "F", "N/A"]);
  assert.equal(getRevenueCoverageGradeColor("N/A"), "#94a3b8");
});
