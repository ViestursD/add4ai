import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("GET /health returns Add4AI service health", async () => {
  const response = await worker.fetch(new Request("https://local.add4ai.test/health"), { APP_ENV: "test" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: "add4ai", environment: "test" });
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("unknown API paths fail closed and do not return implementation details", async () => {
  const response = await worker.fetch(new Request("https://local.add4ai.test/api/v1/unknown"), { APP_ENV: "test" });
  assert.equal(response.status, 501);
  assert.deepEqual(await response.json(), { ok: false, error: "not_implemented", message: "Add4AI MVP API is being initialized." });
});

test("non-API route requires configured static assets", async () => {
  const response = await worker.fetch(new Request("https://local.add4ai.test/"), { APP_ENV: "test" });
  assert.equal(response.status, 503);
});
