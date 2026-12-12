import { rmSync } from "node:fs";
import { STATE } from "../../playwright.hidup.config";

// The saved state holds the preview cookie: it does not outlive the run.
export default async function teardown() {
  rmSync(STATE, { force: true });
}
