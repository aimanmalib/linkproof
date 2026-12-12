import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { demoPages, en, expectFloor } from "../e2e/helpers";
import { buktiDir } from "../../lib/bukti-dir";

// What only the live origin shows: before site.publicAt a visitor WITHOUT the preview sees the waiting page (noindex),
// /demo/ is open to everyone, and the preview shows the full site. Screenshots = evidence for the deploy: LP_BUKTI names the
// folder (e.g. docs/bukti/<slice>/, relative to the repo root, D68), else the autopilot evidence folder, else a temp folder. Never a tracked folder by default:
// a run must not overwrite committed evidence of an earlier deploy and leave the tree dirty.
const SHOTS = buktiDir(process.env, resolve(__dirname, "../../.."), tmpdir());
const NARROW = { width: 320, height: 640 };
const waiting = en.launch.title;

test.describe("public, no preview cookie", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("/ and /judges are the waiting page, noindex; /demo/, /privacy, /support stay open", async ({ page, request }) => {
    for (const path of ["/", "/judges"]) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      expect(res?.headers()["x-robots-tag"]).toBe("noindex");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(waiting);
    }
    for (const path of ["/demo", ...demoPages.pages.map((p: { id: string }) => `/demo/${p.id}`)]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
    for (const kind of ["privacy", "support"]) {
      expect((await page.goto(`/${kind}`))?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(en[kind].title);
    }
  });
});

test.describe("with the preview", () => {
  test("full site, no overflow at the device width and at 320 px, the checker answers; screenshots", async ({ page }, info) => {
    mkdirSync(SHOTS, { recursive: true });
    const tag = info.project.name.startsWith("webkit") ? "iphone" : "desktop";
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(waiting);
    await expectFloor(page);
    await page.screenshot({ path: join(SHOTS, `w2h-home-${tag}.png`) });
    await page.goto("/#check");
    await expect(page.getByTestId("checker-result")).toHaveAttribute("data-state", "done");
    await page.getByTestId("checker-result").scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(SHOTS, `w2h-check-${tag}.png`) });
    if (tag !== "iphone") return;
    await page.setViewportSize(NARROW);
    for (const path of ["/", "/judges"]) {
      await page.goto(path);
      await expectFloor(page);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expectFloor(page);
    }
    await page.goto("/");
    await page.screenshot({ path: join(SHOTS, "w2h-home-320.png") });
  });
});
