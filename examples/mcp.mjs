import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { AdabError, createProjectClient } from "../src/client.mjs";

const { ADAB_ORIGIN, ADAB_ORGANIZATION, ADAB_PROJECT, ADAB_PROJECT_CREDENTIAL, ADAB_MCP_ALLOW_EXECUTION } = process.env;
const client = createProjectClient({
  origin: ADAB_ORIGIN, organization: ADAB_ORGANIZATION, project: ADAB_PROJECT, credential: ADAB_PROJECT_CREDENTIAL,
});
const server = new McpServer({ name: "adab-business-example", version: "0.1.0" });
const capability = z.string().regex(/^[a-z][a-z0-9_.-]{2,110}$/);
const requestKey = z.string().regex(/^[A-Za-z0-9_-]{16,96}$/);
async function result(action) {
  try {
    return { content: [{ type: "text", text: JSON.stringify(await action()) }] };
  } catch (err) {
    return { isError: true, content: [{ type: "text", text: err instanceof AdabError ? err.message : "ADAB request could not be completed" }] };
  }
}
server.registerTool("adab_compatibility", {
  description: "Look up the catalog API floor. Uses one eligible query unit. Reuse the same key when retrying the same request.",
  inputSchema: { capability_id: capability, android_api: z.number().int().min(1).max(999), request_key: requestKey },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
}, (args) => result(() => client.compatibility(args.capability_id, args.android_api, args.request_key)));
server.registerTool("adab_job_status", {
  description: "Read the state of an accepted job. A queued or leased job has not completed.",
  inputSchema: { job_id: z.string().uuid() },
  annotations: { readOnlyHint: true, openWorldHint: true },
}, (args) => result(() => client.getJob(args.job_id)));
if (ADAB_MCP_ALLOW_EXECUTION === "true") {
  server.registerTool("adab_enqueue", {
    description: "Request an allowed capability on the enrolled executor. The job may trigger a real effect. Reuse the same key for retries.",
    inputSchema: { capability_id: capability, request_key: requestKey },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
  }, (args) => result(() => client.enqueue(args.capability_id, args.request_key)));
}
await server.connect(new StdioServerTransport());
