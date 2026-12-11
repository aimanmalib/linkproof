import { defineConfig, devices } from "@playwright/test";

// The two views a judge uses: a phone (WebKit, iPhone 13) and a laptop (Chromium, 1440 wide).
// Tests run against the production build: `npm run build && npm run e2e`.
// Two servers from the same build, with the clock injected (SITE_NOW, lib/launch.ts): BASE is after site.publicAt (the full
// site, where the kit tests run) and PRE is before it (the waiting page, with a preview token), see tests/e2e/launch.spec.ts.
const PORT = Number(process.env.E2E_PORT ?? 4317);
const BASE = `http://127.0.0.1:${PORT}`;
export const PRE_PORT = PORT + 1;
const PRE = `http://127.0.0.1:${PRE_PORT}`;
export const E2E_PREVIEW_TOKEN = "e2e-preview-token-not-secret";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: BASE, trace: "retain-on-failure" },
  projects: [
    { name: "webkit-iphone13", use: { ...devices["iPhone 13"] } },
    { name: "chromium-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: `npm run start -- -p ${PORT} -H 127.0.0.1`,
      url: BASE,
      env: { ...process.env, SITE_NOW: "2027-01-05T00:00:00Z", PREVIEW_TOKEN: "" } as Record<string, string>,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run start -- -p ${PRE_PORT} -H 127.0.0.1`,
      url: `${PRE}/demo`,
      env: { ...process.env, SITE_NOW: "2026-12-15T00:00:00Z", PREVIEW_TOKEN: E2E_PREVIEW_TOKEN } as Record<string, string>,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
