import { defineConfig, devices } from "@playwright/test";

// The deployed site, before site.publicAt: the same floor + judge-path specs as the local e2e, run against the LIVE origin
// through the preview token (deploy/preview.token, read at run time, never printed), plus tests/hidup/ for what only the
// live origin can show (the public still sees the waiting page, /demo/ is open). Run after a deploy, from site/:
//   ~/ops/autopilot/bin/ujian-pelayar.sh npx playwright test -c playwright.hidup.config.ts
// LP_LIVE_URL overrides the origin (default = kit.config.json "url"). Not part of `npm run e2e` or the gate.
import kit from "./kit.config.json";

export const LIVE = (process.env.LP_LIVE_URL ?? kit.url).replace(/\/$/, "");
export const STATE = process.env.LP_PREVIEW_STATE ?? `${process.env.TMPDIR ?? "/tmp"}/linkproof-preview-${process.pid}.json`;
process.env.LP_PREVIEW_STATE = STATE; // the same path in the setup and in the workers

export default defineConfig({
  testDir: "tests",
  testMatch: ["e2e/floor.spec.ts", "e2e/judge-path.spec.ts", "hidup/*.spec.ts"],
  globalSetup: "./tests/hidup/setup.ts",
  globalTeardown: "./tests/hidup/teardown.ts",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: [["list"]],
  // no trace: a trace would record the cookie that carries the preview token
  use: { baseURL: LIVE, trace: "off", storageState: STATE },
  projects: [
    { name: "webkit-iphone13", use: { ...devices["iPhone 13"] } },
    { name: "chromium-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
});
