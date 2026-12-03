# ADAB — SDK and MCP for Android Mobile AI Agents

ADAB (Android Device AI Bridge) is an SDK for building Android mobile AI agents and integrating Android app capabilities with AI tools. Browse Android operations offline, connect an MCP client to a scoped project, or expose your own app features through Android Binder. For example, look up the API level for opening a camera app, or submit a vibration job to a registered, permitted executor. The installed executor determines which actions can actually run.

[Start locally](#try-it-locally) · [Hosted pricing](PRICING.md) · [한국어](README.ko.md)

| Resource | Purpose |
| --- | --- |
| [Public capability catalog](catalog.json) | 191 entries across 33 categories. Use the stable capability IDs and version hash. |
| [OpenAPI contract](openapi.json) | Compatibility lookup, job submission and status, and executor claim and result reporting. |
| [JavaScript client](src/client.mjs) | Node.js 22+ client for partner backends and separately authenticated executors. |
| [Local MCP example](examples/mcp.mjs) | A stdio MCP adapter for developer clients with scoped project access. |
| [Android Binder example](android/README.md) | Expose narrowly scoped features from your own Android app to a trusted bridge. |
| [Korean quick start](README.ko.md) | 한국어 시작 안내. |

## Try it locally

Clone the repository with Node.js 22 or later. Run `npm run catalog -- camera` to search the local catalog by capability ID, English name, or category without network access or credentials. Run `npm ci` followed by `npm test` to try the SDK and local MCP tests with synthetic responses.

The [hosted sandbox health endpoint](https://sandbox-api.adab.work/healthz) is public. Authenticated requests and job delivery require a provisioned project. Open a [sandbox access request](https://github.com/seogongteak-dotcom/adab-developer-sdk/issues/new/choose) with your intended integration and capability IDs. Keep credentials and private project material out of public issues. The free pilot supports up to 10 organizations at once. Each organization has 14 days of access and a monthly limit of up to 100 successful compatibility queries and 20 accepted job requests across its projects. Accepted jobs use the sandbox allowance even if the execution later fails. Sandbox activity carries no ADAB usage charges.

After receiving your sandbox project credential via a private channel, set `ADAB_ORIGIN`, `ADAB_ORGANIZATION`, `ADAB_PROJECT`, and `ADAB_PROJECT_CREDENTIAL` in your server environment. Set the origin to `https://sandbox-api.adab.work` and run `npm run demo`. The demo submits the same lookup twice with one idempotency key and compares the returned receipt IDs.

## How to integrate

To use the example with a stdio-capable MCP client, install dependencies with `npm ci`. Configure the client to launch `node` with the absolute path to `examples/mcp.mjs`; pass the project settings through its process environment. The adapter starts with compatibility and job-status tools. Enable job submission explicitly with `ADAB_MCP_ALLOW_EXECUTION=true` after provisioning and approving the executor. This adapter runs locally and has no public ChatGPT directory registration of its own.

1. Resolve a capability ID in the public catalog. `meets_api_floor` compares the submitted Android API level to the catalog floor. `device_verified` is false for this operation. Hardware, permissions, roles, and OEM behavior still require an independent device check.
2. Submit an allowlisted job using a project credential. Use a stable idempotency key per intention and retain it across retries. The server retains accepted keys for 72 hours. A replay of a job returns its original acceptance receipt. Use the job status route for the latest state.
3. A registered executor claims the job once, enforces the operation's local scope and expiry, and reports `succeeded`, `failed`, or `unknown`. Keep a durable record on the executor to recover from local failures. Report success after observing the effect. A job whose result is uncertain requires reconciliation before any new submission.
4. A successful compatibility lookup uses one query unit. A job uses one execution unit after the registered executor reports success. Failed, expired, revoked, and unknown jobs use zero execution units. The sandbox can be used to test the contract. Commercial pricing and settlement are separate arrangements.

Keep credentials on your backend or dedicated executor. Jobs accept a capability ID and return bounded status fields. The Business API carries no camera frames, contacts, text bodies, files, or device credentials belonging to the consumer product. A catalog entry says nothing about whether a particular executor supports it.

This SDK and its catalog snapshot are available under the [MIT License](LICENSE). See [developer hosting prices and quotes](PRICING.md) for hosted service after the free trial.
