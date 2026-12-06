import assert from "node:assert/strict";
import { test } from "node:test";
import { assignHistoricalInstitutionColors as assign } from "../src/utils/historicalInstitutionColors.ts";

test("assigns four distinct colors", () => {
  assert.equal(new Set(assign([1, 2, 3, 4]).values()).size, 4);
});
test("preserves retained colors and reuses a vacant color", () => {
  const initial = assign([1, 2, 3, 4]);
  const next = assign([2, 3, 4, 5], initial);
  for (const id of [2, 3, 4]) assert.equal(next.get(id), initial.get(id));
  assert.equal(next.get(5), initial.get(1));
  assert.equal(next.has(1), false);
});
test("returns the same mapping when membership is unchanged", () => {
  const initial = assign([1, 2]);
  assert.equal(assign([2, 1], initial), initial);
});
test("clears colors when all institutions are removed", () => {
  assert.equal(assign([], assign([1, 2])).size, 0);
});
