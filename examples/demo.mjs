import { randomUUID } from "node:crypto";
import { createProjectClient } from "../src/client.mjs";

const { ADAB_ORIGIN, ADAB_ORGANIZATION, ADAB_PROJECT, ADAB_PROJECT_CREDENTIAL } = process.env;
const client = createProjectClient({
  origin: ADAB_ORIGIN, organization: ADAB_ORGANIZATION, project: ADAB_PROJECT, credential: ADAB_PROJECT_CREDENTIAL,
});
const requestId = randomUUID();
const first = await client.compatibility("android.camera.open_app", 36, requestId);
const retry = await client.compatibility("android.camera.open_app", 36, requestId);
if (first.receipt_id !== retry.receipt_id) throw new Error("Replay returned a different receipt");
console.log(JSON.stringify(first, null, 2));
