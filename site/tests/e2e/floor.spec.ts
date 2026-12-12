import { expect, test } from "@playwright/test";
import { demoPages, expectFloor, expectWordsWhole, settle, watch } from "./helpers";

// Visual floor, measured not eyeballed: no horizontal overflow (also at 320 px, also in the long language),
// every tappable thing at least 44 px, a clean console, on every page and in every state a judge can reach.
const PAGES = ["/", "/judges"];
const NARROW = { width: 320, height: 640 };

for (const path of PAGES) {
  test(`floor ${path}`, async ({ page }) => {
    const log = watch(page);
    await page.goto(path);
    await settle(page);
    await expectFloor(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expectFloor(page);

    await page.setViewportSize(NARROW);
    await page.goto(path);
    await settle(page);
    await expectFloor(page);

    await page.getByRole("button", { name: "BM" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ms");
    await expectFloor(page);
    log.expectClean();
  });
}

// The numbers judges compare: every cell keeps its words whole (the table scrolls sideways instead), on the phone and at
// 320 px in the long language.
test("floor: /judges table keeps words whole", async ({ page }) => {
  const table = '[data-testid="judge-guide"] table';
  await page.goto("/judges");
  await expectWordsWhole(page, table);
  await page.setViewportSize(NARROW);
  await page.goto("/judges");
  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await expectWordsWhole(page, table);
  await expectFloor(page);
});

test("floor: every checker result at 320 px, in the long language", async ({ page }) => {
  const log = watch(page);
  await page.setViewportSize(NARROW);
  await page.goto("/");
  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  for (const { id } of demoPages.pages) {
    await page.getByRole("radio", { name: new RegExp(`/demo/${id}\\b`) }).check();
    await expect(page.getByTestId("checker-result")).toHaveAttribute("data-page", id);
    await expect(page.getByTestId("checker-result")).toHaveAttribute("data-state", "done");
    await page.getByTestId("checker-result").scrollIntoViewIfNeeded();
    await expectFloor(page);
  }
  log.expectClean();
});
