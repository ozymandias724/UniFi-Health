import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGradeMigration } from "../src/utils/buildGradeMigration.ts";

const record = (unitid: number, revenue: number | null) => ({
  unitid, rev_total_current: revenue, exp_total_current: 100,
});

test("matches by UNITID and measures direction and magnitude", () => {
  const result = buildGradeMigration([record(1, 50), record(2, 120), record(3, 95)],
    [record(3, 100), record(1, 120), record(2, 80)]);
  assert.deepEqual(result.improved, [1]);
  assert.deepEqual(result.declined, [2]);
  assert.deepEqual(result.unchanged, [3]);
  assert.deepEqual(result.changes.map(change => change.steps), [4, -3, 0]);
  assert.equal(result.transitionMatrix.F.A, 1);
  assert.equal(result.transitionMatrix.A.D, 1);
  assert.equal(result.transitionMatrix.C.C, 1);
  assert.equal(result.matchedCount, 3);
  assert.equal(result.gradedCount, 3);
});

test("separates unmatched and unavailable institutions", () => {
  const result = buildGradeMigration([record(1, null), record(2, 120), record(3, 95)],
    [record(1, 120), record(2, null), record(4, 95)]);
  assert.deepEqual(result.unavailable, [1, 2]);
  assert.deepEqual(result.previousOnly, [3]);
  assert.deepEqual(result.currentOnly, [4]);
  assert.equal(result.matchedCount, 2);
  assert.equal(result.gradedCount, 0);
});

test("empty populations produce an empty migration and zero matrix", () => {
  const result = buildGradeMigration([], []);
  assert.equal(result.matchedCount, 0);
  assert.deepEqual(result.changes, []);
  assert.equal(Object.values(result.transitionMatrix).flatMap(row => Object.values(row)).reduce((a, b) => a + b, 0), 0);
});

test("does not mutate input records", () => {
  const before = Object.freeze([Object.freeze(record(1, 95))]);
  const after = Object.freeze([Object.freeze(record(1, 120))]);
  assert.deepEqual(buildGradeMigration(before, after).improved, [1]);
  assert.equal(before[0].rev_total_current, 95);
});
