import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("stdio MCP consumes the project API and gates its writing tool", async (t) => {
  const endpoint = createServer((req, res) => {
    assert.equal(req.url, "/v1/projects/demo-org/example-app/compatibility");
    assert.equal(req.headers.authorization, "Bearer test-mcp-key");
    assert.equal(req.headers["idempotency-key"], "fixture-mcp-0123456");
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ receipt_id: "test-only", device_verified: false }));
  });
  await new Promise((resolve) => endpoint.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => endpoint.close(resolve)));
  for (const execution of ["false", "true"]) {
    const client = new Client({ name: "test-client", version: "1.0.0" });
    const transport = new StdioClientTransport({
      command: process.execPath, args: [fileURLToPath(new URL("../examples/mcp.mjs", import.meta.url))],
      env: {
        ADAB_ORIGIN: "http://127.0.0.1:" + endpoint.address().port,
        ADAB_ORGANIZATION: "demo-org", ADAB_PROJECT: "example-app",
        ADAB_PROJECT_CREDENTIAL: "test-mcp-key", ADAB_MCP_ALLOW_EXECUTION: execution,
      },
    });
    try {
      await client.connect(transport);
      const { tools } = await client.listTools();
      assert.deepEqual(tools.map((tool) => tool.name),
        execution === "true" ? ["adab_compatibility", "adab_job_status", "adab_enqueue"] : ["adab_compatibility", "adab_job_status"]);
      const result = await client.callTool({ name: "adab_compatibility",
        arguments: { capability_id: "android.camera.open_app", android_api: 36, request_key: "fixture-mcp-0123456" } });
      assert.equal(result.isError, undefined);
      assert.equal(JSON.parse(result.content[0].text).receipt_id, "test-only");
    } finally {
      await client.close();
    }
  }
});
