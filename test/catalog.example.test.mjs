import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../examples/catalog.mjs", import.meta.url));
test("catalog search works offline and reports API floors", () => {
  const output = execFileSync(process.execPath, [script, "Camera"], { encoding: "utf8" });
  assert.match(output, /android\.camera\.open_app.*API 36\+/);
  const empty = execFileSync(process.execPath, [script, "zzzz-fixture"], { encoding: "utf8" });
  assert.match(empty, /No matching entries/);
});
