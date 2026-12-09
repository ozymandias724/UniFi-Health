import assert from "node:assert/strict";
import { test } from "node:test";

import { getRevenueCoverageRatio } from "../src/utils/getRevenueCoverageRatio.ts";
import { getRevenueCoverageRating } from "../src/utils/revenueCoverageRating.ts";

test("calculates revenue as a percentage of expenses", () => {
  assert.equal(getRevenueCoverageRatio(120, 100), 120);
  assert.equal(getRevenueCoverageRatio(100, 100), 100);
  assert.equal(getRevenueCoverageRatio(80, 100), 80);
  assert.equal(getRevenueCoverageRatio(0, 100), 0);
});

test("rejects missing or invalid financial totals", () => {
  assert.equal(getRevenueCoverageRatio(null, 100), null);
  assert.equal(getRevenueCoverageRatio(100, null), null);
  assert.equal(getRevenueCoverageRatio(100, 0), null);
  assert.equal(getRevenueCoverageRatio(100, -1), null);
  assert.equal(getRevenueCoverageRatio(-1, 100), null);
  assert.equal(getRevenueCoverageRatio(NaN, 100), null);
  assert.equal(getRevenueCoverageRatio(100, NaN), null);
  assert.equal(getRevenueCoverageRatio(Infinity, 100), null);
  assert.equal(getRevenueCoverageRatio(100, Infinity), null);
});

test("rejects non-finite calculated ratios", () => {
  assert.equal(
    getRevenueCoverageRatio(Number.MAX_VALUE, Number.MIN_VALUE),
    null,
  );
});

test("classifies ratios at exact color boundaries", () => {
  assert.equal(getRevenueCoverageRating(120, 100).color, "#16a34a");
  assert.equal(getRevenueCoverageRating(119.99, 100).color, "#84cc16");
  assert.equal(getRevenueCoverageRating(105, 100).color, "#84cc16");
  assert.equal(getRevenueCoverageRating(104.99, 100).color, "#eab308");
  assert.equal(getRevenueCoverageRating(95, 100).color, "#eab308");
  assert.equal(getRevenueCoverageRating(94.99, 100).color, "#f97316");
  assert.equal(getRevenueCoverageRating(80, 100).color, "#f97316");
  assert.equal(getRevenueCoverageRating(79.99, 100).color, "#dc2626");
  assert.equal(getRevenueCoverageRating(0, 100).color, "#94a3b8");
});

test("uses neutral gray for unavailable or invalid revenue", () => {
  for (const revenue of [null, NaN, Infinity, -Infinity, -1]) {
    assert.equal(getRevenueCoverageRating(revenue, 100).color, "#94a3b8");
  }
});
