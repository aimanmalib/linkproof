// The live spec's screenshot folder (D68): a relative LP_BUKTI lands under the repo root, not under site/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buktiDir } from "../lib/bukti-dir.ts";

const ROOT = "/r/linkproof";
const TMP = "/t";

test("a relative LP_BUKTI resolves against the repo root", () => {
  assert.equal(buktiDir({ LP_BUKTI: "docs/bukti/x" }, ROOT, TMP), "/r/linkproof/docs/bukti/x");
  assert.equal(buktiDir({ LP_BUKTI: "./docs/bukti/x/" }, ROOT, TMP), "/r/linkproof/docs/bukti/x");
});

test("an absolute LP_BUKTI is kept and wins over the autopilot folder", () => {
  assert.equal(buktiDir({ LP_BUKTI: "/abs/b", AUTOPILOT_BUKTI_DIR: "/ap" }, ROOT, TMP), "/abs/b");
});

test("without LP_BUKTI: autopilot folder, then a temp folder; blank values count as unset", () => {
  assert.equal(buktiDir({ AUTOPILOT_BUKTI_DIR: "/ap" }, ROOT, TMP), "/ap");
  assert.equal(buktiDir({ LP_BUKTI: " ", AUTOPILOT_BUKTI_DIR: "" }, ROOT, TMP), "/t/linkproof-hidup");
  assert.equal(buktiDir({}, ROOT, TMP), "/t/linkproof-hidup");
});

test("the live spec takes its folder from buktiDir with the repo root, not straight from the environment", () => {
  const spec = readFileSync(new URL("./hidup/awam.spec.ts", import.meta.url), "utf8");
  assert.match(spec, /const SHOTS = buktiDir\(process\.env, resolve\(__dirname, "\.\.\/\.\.\/\.\."\), tmpdir\(\)\);/);
  assert.doesNotMatch(spec, /process\.env\.LP_BUKTI/);
});
