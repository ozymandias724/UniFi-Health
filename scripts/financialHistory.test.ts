import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFinancialHistory, getHistoricalYears } from "../src/utils/buildFinancialHistory.ts";
import { MAX_COMPARISON_SELECTIONS } from "../src/config/comparison.ts";

test("historical window is chronological, unique and limited to Compare capacity", () => {
  const years = [2024, 2018, 2023, 2022, 2021, 2024, 2020];
  assert.deepEqual(getHistoricalYears(years), [2018, 2020, 2021, 2022, 2023, 2024].slice(-MAX_COMPARISON_SELECTIONS));
  assert.equal(years[0], 2024);
  assert.deepEqual(getHistoricalYears([]), []);
});

test("missing years remain gaps and current totals are used", () => {
  const rows = buildFinancialHistory([2022, 2020, 2021], {
    2020: { rev_total_current: 100, exp_total_current: 75 },
    2022: { rev_total_current: 0, exp_total_current: 20 },
  });
  assert.deepEqual(rows, [
    { year: 2020, revenue: 100, expenses: 75, balance: 25, ratio: 75, available: true },
    { year: 2021, revenue: null, expenses: null, balance: null, ratio: null, available: false },
    { year: 2022, revenue: 0, expenses: 20, balance: -20, ratio: null, available: true },
  ]);
});

test("signed totals are preserved but invalid ratios are unavailable", () => {
  const [negative, sentinel, overrun] = buildFinancialHistory([2020, 2021, 2022], {
    2020: { rev_total_current: -100, exp_total_current: 20 },
    2021: { rev_total_current: -2, exp_total_current: 0 },
    2022: { rev_total_current: 100, exp_total_current: 125 },
  });
  assert.equal(negative.balance, -120);
  assert.equal(negative.ratio, null);
  assert.equal(sentinel.revenue, null);
  assert.equal(sentinel.expenses, 0);
  assert.equal(sentinel.balance, null);
  assert.equal(overrun.ratio, 125);
  assert.equal(overrun.balance, -25);
});
