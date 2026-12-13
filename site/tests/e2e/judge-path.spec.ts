import { expect, test, type Page } from "@playwright/test";
import { app, config, demoPages, en, fill, ms, watch } from "./helpers";

// The path a judge takes in their first minutes on the full site (after site.publicAt, or with the preview token):
// the pitch, the checker on the five demo pages, the guide. Green on both engines = the site can be judged.

// The one check each demo page exists to fail (data/demo-pages.json «defect»; the same table as tests/engine-demo.test.ts).
const DEFECT: Record<string, string | null> = { good: null, "no-image": "og-image", noindex: "noindex", "robots-blocked": "robots-preview", "bad-utm": "utm" };
const CHECKS = ["og-text", "og-image", "twitter-card", "robots-preview", "noindex", "http-status", "utm"]; // panel order (RT-P11)

async function pick(page: Page, id: string) {
  await page.getByRole("radio", { name: new RegExp(`/demo/${id}\\b`) }).check();
  const result = page.getByTestId("checker-result");
  await expect(result).toHaveAttribute("data-page", id);
  await expect(result).toHaveAttribute("data-state", "done");
  return result;
}

test("first screen: the problem in one sentence, the primary action, the real broken card", async ({ page }) => {
  const log = watch(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(fill(en.home.title));
  const primary = page.locator("main").getByRole("link", { name: en.home.primary });
  await expect(primary).toBeVisible();
  const box = await primary.boundingBox();
  expect(box!.y + box!.height, "primary action sits on the first screen").toBeLessThanOrEqual(page.viewportSize()!.height);
  // the hero card is the no-image demo page: its image check is stamped as failing
  await expect(page.getByTestId("proof-card")).toBeVisible();
  await expect(page.locator('[data-check="image"]')).toHaveAttribute("data-result", "fail");
  // the event strip: honest label always; slides / video / source links only when kit.config.json sets them
  const notice = page.getByTestId("notice");
  await expect(notice).toContainText(fill(en.notice.text));
  for (const [key, label] of [["slides", en.notice.slides], ["video", en.notice.video], ["repo", en.notice.source]] as const) {
    await expect(notice.getByRole("link", { name: label })).toHaveCount(config[key] ? 1 : 0);
  }
  // video and install appear only when kit.config.json has them
  await expect(page.locator("main iframe")).toHaveCount(config.video ? 1 : 0);
  await expect(page.getByTestId("install-none")).toHaveCount(config.install ? 0 : 1);
  const installLink = page.locator("#install").getByRole("link", { name: en.home.install.button });
  await expect(installLink).toHaveCount(config.install ? 1 : 0);
  if (config.install) await expect(installLink).toHaveAttribute("href", config.install);
  log.expectClean();
});

test("checker: the primary action leads to the live check, each demo page fails exactly its one defect", async ({ page }) => {
  const log = watch(page);
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: en.home.primary }).click();
  await expect(page).toHaveURL(/#check$/);
  // the first page is checked on arrival, no click needed
  const first = page.getByTestId("checker-result");
  await expect(first).toHaveAttribute("data-state", "done");
  await expect(first).toHaveAttribute("data-page", "no-image");
  await expect(page.getByTestId("card-no-image")).toBeVisible();

  for (const { id } of demoPages.pages) {
    const result = await pick(page, id);
    const rows = result.locator("li[data-check]");
    await expect(rows).toHaveCount(CHECKS.length);
    expect(await rows.evaluateAll((els) => els.map((el) => el.getAttribute("data-check")))).toEqual(CHECKS);
    const failing = await result.locator('li[data-check]:not([data-result="pass"])').evaluateAll((els) => els.map((el) => el.getAttribute("data-check")));
    expect(failing, id).toEqual(DEFECT[id] ? [DEFECT[id]] : []);
    await expect(page.getByTestId("checker-verdict")).toHaveText(en.checker.verdict[DEFECT[id] ? "fail" : "pass"]);
    if (DEFECT[id]) {
      const row = result.locator(`li[data-check="${DEFECT[id]}"]`);
      await expect(row).toContainText(app.en["panel.fix"]);
      await expect(row).toContainText(app.en["verdict.fail"]);
    }
  }
  // good page: the card carries the page's own image, in each of the three styles
  await pick(page, "good");
  for (const style of ["chat", "pro", "feed"]) {
    // the radios are visually hidden inside their labels (components/kit/segmented.tsx): click the label, as a visitor does
    await page.locator("label", { hasText: app.en[`panel.preview.style.${style}`] }).click();
    await expect(page.locator(`[data-testid=checker-card] [data-style=${style}] img`)).toBeVisible();
  }
  log.expectClean();
});

test("checker in Bahasa Melayu: the Jira app's own Malay text", async ({ page }) => {
  const log = watch(page);
  await page.goto("/");
  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await pick(page, "noindex");
  await expect(page.getByTestId("checker-verdict")).toHaveText(ms.checker.verdict.fail);
  await expect(page.locator('li[data-check="noindex"]')).toContainText(app.ms["check.noindex"]);
  log.expectClean();
});

test("judge guide: the repo guide, site requirement first, the numbers table, demo links stay on this site", async ({ page }) => {
  const log = watch(page);
  await page.goto("/");
  await page.locator("main").getByRole("link", { name: en.home.secondary }).first().click();
  await expect(page).toHaveURL(/\/judges$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(en.judges.title);
  const guide = page.getByTestId("judge-guide");
  await expect(guide.locator("p").first()).toContainText("Jira only");
  await expect(guide.locator("table tbody tr")).toHaveCount(demoPages.pages.length);
  const href = await guide.locator("table a").first().getAttribute("href");
  expect(href).toBe(`${demoPages.base}/good`);
  log.expectClean();
});
