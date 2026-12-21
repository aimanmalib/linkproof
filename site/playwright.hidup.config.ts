import { defineConfig, devices } from "@playwright/test";

// The deployed site, after site.publicAt: the same floor + judge-path specs as the local e2e, run against the LIVE origin as
// an ordinary visitor (no preview token: the site is open), plus tests/hidup/ for what only the live origin can show. The
// waiting page and the token are covered by tests/e2e/launch.spec.ts with an injected clock. Run after a deploy, from site/:
//   ~/ops/autopilot/bin/ujian-pelayar.sh npx playwright test -c playwright.hidup.config.ts
// LP_LIVE_URL overrides the origin (default = kit.config.json "url"). Not part of `npm run e2e` or the gate.
import kit from "./kit.config.json";

export const LIVE = (process.env.LP_LIVE_URL ?? kit.url).replace(/\/$/, "");

export default defineConfig({
  testDir: "tests",
  testMatch: ["e2e/floor.spec.ts", "e2e/judge-path.spec.ts", "hidup/*.spec.ts"],
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: LIVE, trace: "off" },
  projects: [
    { name: "webkit-iphone13", use: { ...devices["iPhone 13"] } },
    { name: "chromium-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
});
