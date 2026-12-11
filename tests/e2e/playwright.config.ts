// Panel e2e against the local preview (scripts/pratonton). One server with in-memory state, so tests run one at a time and
// each starts with POST /__reset. Browsers = the site's Playwright install (same version, scripts/gerbang-ujian.sh).
import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PRATONTON_PORT ?? 4317);

export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts$/,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "line" : "dot",
  use: { baseURL: `http://127.0.0.1:${port}` },
  webServer: {
    command: "node scripts/bina.mjs && node scripts/pratonton.mjs",
    cwd: "../..",
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { PRATONTON_PORT: String(port) },
  },
  projects: [
    { name: "webkit-iphone13", use: { ...devices["iPhone 13"] } },
    { name: "chromium", use: { browserName: "chromium", viewport: { width: 640, height: 900 } } },
  ],
});
