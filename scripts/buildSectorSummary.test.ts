import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSectorSummary } from "../src/utils/buildSectorSummary.ts";

const record = (revenue: number | null, expenses: number | null) => ({
  rev_total_current: revenue,
  exp_total_current: expenses,
});

test("summarizes canonical grades and expense-to-revenue ratios", () => {
  const result = buildSectorSummary([120, 105, 95, 80, 50].map(revenue => record(revenue, 100)));
  assert.deepEqual(result.gradeDistribution, { A: 1, B: 1, C: 1, D: 1, F: 1, "N/A": 0 });
  assert.equal(result.institutionCount, 5);
  assert.equal(result.gradedCount, 5);
  assert.equal(result.coverageCount, 5);
  assert.equal(result.deficitCount, 3);
  assert.equal(result.deficitPercent, 60);
  assert.equal(result.medianExpenseToRevenue, 100 / 95 * 100);
});

test("distinguishes unavailable grades from valid zero-expense coverage", () => {
  const result = buildSectorSummary([record(100, 0), record(100, 100), record(null, 100), record(0, 100), record(100, -2), record(100, -10)]);
  assert.equal(result.institutionCount, 6);
  assert.equal(result.gradedCount, 1);
  assert.equal(result.gradeDistribution["N/A"], 5);
  assert.equal(result.coverageCount, 2);
  assert.equal(result.deficitCount, 0);
  assert.equal(result.deficitPercent, 0);
  assert.equal(result.medianExpenseToRevenue, 50);
});

test("empty and unavailable populations do not imply zero percent", () => {
  for (const records of [[], [record(null, null)]]) {
    const result = buildSectorSummary(records);
    assert.equal(result.gradedCount, 0);
    assert.equal(result.coverageCount, 0);
    assert.equal(result.deficitPercent, null);
    assert.equal(result.medianExpenseToRevenue, null);
  }
});

test("does not mutate the selected population", () => {
  const records = Object.freeze([Object.freeze(record(100, 150)), Object.freeze(record(100, 50))]);
  assert.equal(buildSectorSummary(records).medianExpenseToRevenue, 100);
  assert.equal(records[0].exp_total_current, 150);
});
