// Project summary page (L7), end to end on the local preview (/summary/): the built page, the stand-in host bridge (project
// context), the real handlers. Seed `checked` = MKT-12 with the five sample links checked, MKT-14 two links checked,
// MKT-15 one link not checked yet (scripts/pratonton/server.ts).
import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, seed: "checked" | "empty", query = "theme=light&locale=en_US") {
  await page.request.post(`/__reset?seed=${seed}`);
  await page.goto(`/summary/?${query}`);
}
const groups = (page: Page) => page.locator(".lp-table__group");
const chip = (page: Page, f: string) => page.locator(`.lp-filter__opt[data-filter="${f}"]`);
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test("lists every work item with links, one row per link, with counts per state", async ({ page }) => {
  await open(page, "checked");
  await expect(page.locator("h1")).toHaveText("Campaign links in MKT");
  await expect(groups(page)).toHaveCount(3);
  expect(await groups(page).evaluateAll((g) => g.map((x) => x.getAttribute("data-key")))).toEqual(["MKT-12", "MKT-14", "MKT-15"]);
  await expect(groups(page).nth(0).locator("tr")).toHaveCount(5);
  await expect(groups(page).nth(0).locator(".lp-lozenge")).toHaveText("Fix before launch");
  await expect(groups(page).nth(2).locator(".lp-lozenge")).toHaveAttribute("data-status", "unchecked");
  await expect(chip(page, "all")).toContainText("8");
  await expect(chip(page, "fail")).toContainText("5");
  await expect(chip(page, "pass")).toContainText("2");
  await expect(chip(page, "unchecked")).toContainText("1");
  await expect(page.locator('tr[data-state="fail"]').first()).toContainText("No og:image");
  expect(await page.locator(".lp-table__why").allTextContents()).not.toContainEqual(expect.stringMatching(/[{}]|reason\./));
});

test("filters by state and says when nothing matches", async ({ page }) => {
  await open(page, "checked");
  await chip(page, "fail").click();
  await expect(chip(page, "fail")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await expect(page.locator('tbody tr:not([data-state="fail"])')).toHaveCount(0);
  await expect(groups(page)).toHaveCount(2);
  await chip(page, "warn").click();
  await expect(page.locator(".lp-sum__empty")).toHaveText("No links match this filter.");
  await chip(page, "all").click();
  await expect(page.locator("tbody tr")).toHaveCount(8);
});

test("opens the work item through Jira's router, with a real address for new tabs", async ({ page }) => {
  await open(page, "checked");
  const key = groups(page).nth(1).locator(".lp-table__key");
  await expect(key).toHaveAttribute("href", "https://example.atlassian.net/browse/MKT-14");
  await key.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __navigated?: unknown[] }).__navigated)).toEqual([
    { url: "/browse/MKT-14", type: "same-tab" },
  ]);
});

test("a project without links gets the next step, not an empty table", async ({ page }) => {
  await open(page, "empty");
  await expect(page.locator(".lp-sum__empty")).toContainText("Open a work item, find the Linkproof panel");
  await expect(page.locator(".lp-table, .lp-filter")).toHaveCount(0);
});

test("Malay, dark theme, and no sideways scroll at 320 px", async ({ page }) => {
  await open(page, "checked", "theme=dark&locale=ms_MY");
  await expect(page.locator("h1")).toHaveText("Pautan kempen dalam MKT");
  await expect(chip(page, "fail")).toContainText("Gagal");
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
  expect(await noOverflow(page)).toBe(true);
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await noOverflow(page)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 600));
  expect(await noOverflow(page)).toBe(true);
});
