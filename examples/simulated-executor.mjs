import { createExecutorClient } from "../src/client.mjs";

const { ADAB_ORIGIN, ADAB_ORGANIZATION, ADAB_PROJECT, ADAB_EXECUTOR_CREDENTIAL } = process.env;
const origin = new URL(ADAB_ORIGIN);
if (!["localhost", "127.0.0.1"].includes(origin.hostname)) throw new Error("Simulator accepts loopback only");
const client = createExecutorClient({
  origin: origin.origin, organization: ADAB_ORGANIZATION, project: ADAB_PROJECT, credential: ADAB_EXECUTOR_CREDENTIAL,
});
const { job } = await client.claim();
if (job) {
  const allowed = job.capability_id === "android.audio.vibrate" && Date.parse(job.expires_at) > Date.now();
  // A simulator never performs or attests to a physical device operation.
  const result = await client.report(job.job_id, allowed ? "unknown" : "failed");
  console.log({ simulated: true, job_state: result.state });
} else {
  console.log({ simulated: true, job_state: "empty" });
}
