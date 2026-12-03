import { test } from "node:test";
import assert from "node:assert/strict";
import { createProjectClient, createExecutorClient, AdabError } from "../src/client.mjs";

const response = (value, status) => Response.json(value, { status });
const config = { origin: "http://127.0.0.1:8787", organization: "demo-org", project: "example-app", credential: "unit-test" };
test("project lookup uses the same caller-supplied replay key", async () => {
  const client = createProjectClient({ ...config, fetcher: async (url, req) => {
    assert.equal(url, config.origin + "/v1/projects/demo-org/example-app/compatibility");
    assert.equal(req.redirect, "error");
    assert.equal(req.headers.Authorization, "Bearer unit-test");
    assert.equal(req.headers["Idempotency-Key"], "integration-fixture-01");
    assert.deepEqual(JSON.parse(req.body), { android_api: 36, capability_id: "android.camera.open_app" });
    return response({ device_verified: false }, 200);
  } });
  const invoke = () => client.compatibility("android.camera.open_app", 36, "integration-fixture-01");
  assert.deepEqual(await invoke(), await invoke());
});
test("executor and project credentials use distinct routes, with structured failures", async () => {
  const client = createExecutorClient({ ...config, fetcher: async (url, req) => {
    assert.equal(url, config.origin + "/v1/agents/demo-org/example-app/claim");
    assert.equal(req.body, "{}");
    return response({ error: "unauthorized" }, 401);
  } });
  await assert.rejects(client.claim(), (err) => err instanceof AdabError && err.status === 401 && err.code === "unauthorized");
});
test("credential-bearing calls reject insecure or ambiguous origins and paths", () => {
  for (const origin of ["http://example.com", "file:///x", "https://user@example.com", "https://example.com/base"]) {
    assert.throws(() => createProjectClient({ ...config, origin }), TypeError);
  }
  assert.throws(() => createProjectClient(config).getJob("../usage"), TypeError);
});
