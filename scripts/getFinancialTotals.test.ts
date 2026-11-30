import assert from "node:assert/strict";
import { test } from "node:test";
import { getFinancialTotals } from "../src/utils/getFinancialTotals.ts";

test("selects current totals even when broad totals differ", () => {
  const record = { rev_total_current: 100, exp_total_current: 120,
    total_revenues_additions: 200, total_expenses_deductions: 150 };
  assert.deepEqual(getFinancialTotals(record), { revenue: 100, expenses: 120 });
});

test("preserves zero and signed amounts", () => {
  assert.deepEqual(getFinancialTotals({ rev_total_current: -100, exp_total_current: 0 }),
    { revenue: -100, expenses: 0 });
});

test("normalizes unavailable values without falling back to broad totals", () => {
  for (const value of [null, undefined, -1, -2, -3, NaN, Infinity, "100"]) {
    assert.deepEqual(getFinancialTotals({ rev_total_current: value, exp_total_current: value }),
      { revenue: null, expenses: null });
  }
  assert.deepEqual(getFinancialTotals(undefined), { revenue: null, expenses: null });
});
