import assert from "node:assert/strict";
import { test } from "node:test";
import { parseComparisonUnitids, parseHistoricalUnitids } from "../src/utils/comparisonParams.ts";
import { MAX_COMPARISON_SELECTIONS } from "../src/config/comparison.ts";

test("parses institution IDs in selection order", () => {
  assert.deepEqual(parseComparisonUnitids("166683,166027"), [166683, 166027]);
});

test("deduplicates IDs including equivalent leading zeros", () => {
  assert.deepEqual(parseComparisonUnitids("0166027,166027,166683,166683"), [166027, 166683]);
});

test("ignores invalid entries while retaining valid IDs", () => {
  assert.deepEqual(parseComparisonUnitids("garbage,166027,0,-1,,166683"), [166027, 166683]);
});

test("limits comparisons to unique valid IDs", () => {
  assert.deepEqual(parseComparisonUnitids("bad,1,1,2,3,4,5"), [1, 2, 3, 4, 5].slice(0, MAX_COMPARISON_SELECTIONS));
});

for (const value of [null, "", "garbage", "0", "-1", "1.5", "9007199254740992", "166027:2023", "1e3", " 123", "+123"]) {
  test(`rejects invalid input ${JSON.stringify(value)}`, () => {
    assert.deepEqual(parseComparisonUnitids(value), []);
  });
}

test("preserves IDs through URL parameter encoding", () => {
  const ids = [166027, 166683];
  const params = new URLSearchParams({ unitids: ids.join(","), year: "2023" });
  assert.deepEqual(parseComparisonUnitids(new URLSearchParams(params.toString()).get("unitids")), ids);
});

test("historical comparison supports legacy single-institution links", () => {
  assert.deepEqual(parseHistoricalUnitids(new URLSearchParams("unitid=166027")), [166027]);
  assert.deepEqual(parseHistoricalUnitids(new URLSearchParams("unitid=1,2")), []);
});

test("historical comparison prefers the ordered multi-institution parameter", () => {
  assert.deepEqual(parseHistoricalUnitids(new URLSearchParams("unitid=9&unitids=2,1,2,3,4,5")), [2, 1, 3, 4]);
  assert.deepEqual(parseHistoricalUnitids(new URLSearchParams("unitid=9&unitids=")), []);
  assert.deepEqual(parseHistoricalUnitids(new URLSearchParams()), []);
});
