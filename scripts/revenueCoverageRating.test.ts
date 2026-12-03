import { test } from "node:test";
import assert from "node:assert/strict";
import { getRevenueCoverageRating } from "../src/utils/getFinanceColor.ts";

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
