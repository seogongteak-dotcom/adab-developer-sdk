import { randomUUID } from "node:crypto";

const slug = /^[a-z][a-z0-9-]{2,39}$/;
const jobId = /^[A-Za-z0-9_-]{16,96}$/;

export class AdabError extends Error {
  constructor(status, code) {
    super("ADAB API " + status + ": " + code);
    this.status = status;
    this.code = code;
  }
}
function connect({ origin, organization, project, credential, fetcher = fetch }, role) {
  const url = new URL(origin);
  if ((url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))
    || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new TypeError("An HTTPS origin or loopback HTTP origin is required");
  }
  if (typeof organization !== "string" || !slug.test(organization)
    || typeof project !== "string" || !slug.test(project) || typeof credential !== "string" || !credential.length) {
    throw new TypeError("Organization, project and bearer credential are required");
  }
  const prefix = url.origin + "/v1/" + role + "/" + organization + "/" + project + "/";
  return async (path, payload, idempotencyKey) => {
    const response = await fetcher(prefix + path, {
      method: payload === undefined ? "GET" : "POST",
      headers: { Authorization: "Bearer " + credential, Accept: "application/json",
        ...(payload === undefined ? {} : { "Content-Type": "application/json" }),
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
      body: payload === undefined ? undefined : JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new AdabError(response.status, body?.error || "unexpected_response");
    if (!body || typeof body !== "object") throw new AdabError(response.status, "unexpected_response");
    return body;
  };
}
function validJob(id) {
  if (typeof id !== "string" || !jobId.test(id)) throw new TypeError("Invalid job ID");
  return id;
}
export function createProjectClient(options) {
  const call = connect(options, "projects");
  return Object.freeze({
    compatibility: (capabilityId, androidApi, idempotencyKey = randomUUID()) =>
      call("compatibility", { capability_id: capabilityId, android_api: androidApi }, idempotencyKey),
    enqueue: (capabilityId, idempotencyKey = randomUUID()) =>
      call("jobs", { capability_id: capabilityId }, idempotencyKey),
    getJob: (id) => call("jobs/" + validJob(id)),
    usage: () => call("usage"),
  });
}
export function createExecutorClient(options) {
  const call = connect(options, "agents");
  return Object.freeze({
    claim: () => call("claim", {}),
    report: (id, state) => call("result/" + validJob(id), { state }),
  });
}
