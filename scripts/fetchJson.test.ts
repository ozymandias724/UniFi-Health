import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchJson, fetchJsonArray } from "../src/utils/fetchJson.ts";

const URL = "https://example.com/data.json";

test("returns parsed JSON", async (t) => {
  const data = { unitid: 123 };

  t.mock.method(globalThis, "fetch", async () => Response.json(data));

  assert.deepEqual(await fetchJson(URL, "Test"), data);
});

test("throws descriptive HTTP errors", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 404 }),
  );

  await assert.rejects(
    fetchJson(URL, "Failed to load directory"),
    /Failed to load directory: 404/,
  );
});

test("forwards the abort signal", async (t) => {
  const controller = new AbortController();

  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({}),
  );

  await fetchJson(URL, "Test", controller.signal);

  assert.deepEqual(fetch.mock.calls[0].arguments, [
    URL,
    { signal: controller.signal },
  ]);
});

test("rejects malformed JSON", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("invalid json"));

  await assert.rejects(fetchJson(URL, "Test"), SyntaxError);
});


test("accepts populated and empty annual arrays", async (t) => {
  for (const data of [[{ unitid: 123 }], []]) {
    const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(data));
    assert.deepEqual(await fetchJsonArray(URL, "Annual data"), data);
    fetch.mock.restore();
  }
});

test("rejects non-array annual payloads with a descriptive error", async (t) => {
  for (const data of [null, {}, { results: [] }, "invalid", 123]) {
    const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(data));
    await assert.rejects(
      fetchJsonArray(URL, "Failed to load financial summaries"),
      /Failed to load financial summaries: expected a JSON array/,
    );
    fetch.mock.restore();
  }
});
