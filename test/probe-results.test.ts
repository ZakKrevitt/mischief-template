import { test } from "node:test";
import assert from "node:assert/strict";
import { publicJob, runProbeCases } from "../scripts/probe-results.ts";

test("probe records omit signed links, polling links, and provider error text", () => {
  const result = publicJob({ id: "paid", status: "completed", polling_url: "https://example.com/private",
    urls: ["https://store.example/file?secret=1"], unsigned_urls: ["private"], error: "secret", usage: { cost: 0.015 } });
  assert.equal(result?.id, "paid");
  assert.equal(result?.usage?.cost, 0.015);
  assert.doesNotMatch(JSON.stringify(result), /secret|private|urls|polling_url/);
});

test("probe cases never exceed three concurrent calls and retain result order", async () => {
  let active = 0, peak = 0;
  const results = await runProbeCases([0, 1, 2, 3, 4, 5, 6], async (n) => {
    peak = Math.max(peak, ++active);
    await new Promise((r) => setTimeout(r, 2));
    active--;
    return n;
  });
  assert.equal(peak, 3);
  assert.deepEqual(results, [0, 1, 2, 3, 4, 5, 6]);
});
