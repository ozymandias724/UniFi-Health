/// <reference types="vite/client" />
import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchUniversityFinances } from "../src/services/universityData.ts";

const record = { unitid: 123, year: 2023, income_net: -1 };

test("returns the requested record without changing signed amounts", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ results: [record] }));
  assert.deepEqual(await fetchUniversityFinances(123, 2023), record);
});

test("returns null for an empty result", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ results: [] }));
  assert.equal(await fetchUniversityFinances(123, 2023), null);
});

test("rejects malformed response envelopes", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ results: null }));
  await assert.rejects(fetchUniversityFinances(123, 2023), /invalid response/);
});

for (const unexpected of [{ ...record, unitid: 456 }, { ...record, year: 2022 }, null, {}]) {
  test(`rejects unexpected record: ${JSON.stringify(unexpected)}`, async (t) => {
    t.mock.method(globalThis, "fetch", async () => Response.json({ results: [unexpected] }));
    await assert.rejects(fetchUniversityFinances(123, 2023), /unexpected record/);
  });
}
