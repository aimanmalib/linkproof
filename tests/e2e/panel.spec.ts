// Work item panel, end to end on the local preview: the built panel, the stand-in host bridge, the real backend handlers and
// the site's own /demo/ pages. The og:image of the demo pages is served from site/public so no test needs the network.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const image = readFileSync(fileURLToPath(new URL("../../site/public/demo/assets/winter-flight.png", import.meta.url)));

async function open(page: Page, seed: "demo" | "checked" | "empty", query = "theme=light&locale=en_US") {
  await page.request.post(`/__reset?seed=${seed}`);
  await page.route("https://linkproof.sasateguh.com/demo/assets/**", (r) => r.fulfill({ body: image, contentType: "image/png" }));
  await page.goto(`/?${query}`);
}

const link = (page: Page, id: string) => page.locator(".lp-link").filter({ has: page.locator(`[title*="/demo/${id}?"]`) });
async function expand(item: ReturnType<typeof link>) {
  const toggle = item.locator(".lp-link__toggle");
  if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
}
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test("opens with the five demo links, checks them, and shows the work item status", async ({ page }) => {
  await open(page, "demo");
  await expect(page.locator(".lp-link")).toHaveCount(5);
  await expect(page.locator(".lp-head__count")).toHaveText("5 of 5 links checked", { timeout: 20_000 });
  await expect(page.locator(".lp-lozenge")).toHaveAttribute("data-status", "fail");
  await expect(page.locator(".lp-lozenge")).toHaveText("Fix before launch");
  await expect(link(page, "good")).toHaveAttribute("data-verdict", "pass");
  for (const id of ["no-image", "noindex", "robots-blocked", "bad-utm"]) await expect(link(page, id)).toHaveAttribute("data-verdict", /warn|fail/);
});

test("draws the share card from the page's tags in three styles, results in RT-P11 order", async ({ page }) => {
  await open(page, "checked");
  const good = link(page, "good");
  await expand(good);
  const card = good.locator(".lp-card");
  await expect(card).toHaveClass(/lp-card--chat/);
  await expect(card.locator(".lp-card__title")).toHaveText("Winter Flight: kites built for the monsoon wind");
  await expect(card.locator("img")).toHaveAttribute("src", "https://linkproof.sasateguh.com/demo/assets/winter-flight.png");
  await good.getByRole("radio", { name: "Professional" }).click();
  await expect(good.locator(".lp-card")).toHaveClass(/lp-card--pro/);
  await good.getByRole("radio", { name: "Social feed" }).click();
  await expect(good.locator(".lp-card")).toHaveClass(/lp-card--feed/);
  await expect(good.locator(".lp-feed__host")).toHaveText("linkproof.sasateguh.com");
  const order = await good.locator(".lp-check").evaluateAll((els) => els.map((e) => e.getAttribute("data-check")));
  expect(order).toEqual(["og-text", "og-image", "twitter-card", "robots-preview", "noindex", "http-status", "utm"]);
});

test("a page without og:image shows the gap in the card and the fix", async ({ page }) => {
  await open(page, "checked");
  const item = link(page, "no-image");
  await expand(item);
  await expect(item.locator(".lp-card__img--none")).toBeVisible();
  const row = item.locator('[data-check="og-image"]');
  await expect(row).toHaveClass(/lp-check--fail/);
  await expect(row.locator(".lp-check__fix")).toContainText("og:image");
});

test("adds a link (refused ones explain why), checks it, and removes it", async ({ page }) => {
  await open(page, "empty");
  await expect(page.locator(".lp-lozenge")).toHaveText("No links");
  const field = page.getByLabel("Campaign link");
  await field.fill("ftp://files.example.com/a");
  await page.getByRole("button", { name: "Add link" }).click();
  await expect(page.locator(".lp-add .lp-error")).toHaveText("This link cannot be checked. Only http and https links can be checked.");
  await field.fill("https://linkproof.sasateguh.com/demo/good");
  await page.getByRole("button", { name: "Add link" }).click();
  await expect(page.locator(".lp-link")).toHaveCount(1);
  await expect(page.locator('[data-check="utm"]')).toHaveClass(/lp-check--fail/, { timeout: 15_000 });
  await expect(page.locator(".lp-lozenge")).toHaveText("Fix before launch");
  await page.getByRole("button", { name: "Remove https://linkproof.sasateguh.com/demo/good" }).click();
  await expect(page.locator(".lp-link")).toHaveCount(0);
  await expect(page.locator(".lp-lozenge")).toHaveText("No links");
});

test("fix tasks: preview, confirm, and no duplicates when asked again", async ({ page }) => {
  await open(page, "checked");
  await page.getByRole("button", { name: "Create fix tasks" }).click();
  const confirm = page.locator(".lp-confirm");
  await expect(confirm.locator("h3")).toContainText("Linkproof will create");
  const count = await confirm.locator(".lp-confirm__list li").count();
  expect(count).toBeGreaterThan(0);
  await confirm.getByRole("button", { name: /^Create \d+ sub-task/ }).click();
  await expect(page.locator(".lp-fix .lp-notice")).toContainText("Created LP-101");
  await page.getByRole("button", { name: "Create fix tasks" }).click();
  await expect(page.locator(".lp-confirm h3")).toHaveText("Every failing check already has a sub-task.");
  await expect(page.locator(".lp-confirm__list li.is-existing")).toHaveCount(count);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator(".lp-confirm")).toHaveCount(0);
});

test("sample: Load gives five results, own URL beside them, Remove takes away exactly the sample in one step", async ({ page }) => {
  await open(page, "empty");
  await expect(page.getByLabel("Campaign link")).toBeVisible();
  await page.getByRole("button", { name: "Load sample" }).click();
  await expect(page.locator(".lp-link")).toHaveCount(5);
  await expect(page.locator(".lp-head__count")).toHaveText("5 of 5 links checked", { timeout: 20_000 });
  await expect(page.locator(".lp-link[data-verdict]")).toHaveCount(5);
  await expect(page.locator(".lp-sample .lp-notice")).toHaveText(
    "5 sample links added and checked. Open a row to see why it passed or failed.",
  );
  await expect(link(page, "good")).toHaveAttribute("data-verdict", "pass");
  const own = page.getByLabel("Try your own URL");
  await own.fill("https://linkproof.sasateguh.com/demo/good");
  await page.getByRole("button", { name: "Add link" }).click();
  await expect(page.locator(".lp-link")).toHaveCount(6);
  await page.getByRole("button", { name: "Create fix tasks" }).click();
  await page.locator(".lp-fix .lp-confirm").getByRole("button", { name: /^Create \d+ sub-task/ }).click();
  await expect(page.locator(".lp-fix .lp-notice")).toContainText("Created LP-101");
  await page.getByRole("button", { name: "Remove sample" }).click();
  const confirm = page.locator(".lp-sample .lp-confirm");
  await expect(confirm.locator("h3")).toHaveText("Remove the sample from this work item?");
  await expect(confirm).toContainText("5 sample link(s) and 5 stored result(s)");
  await expect(confirm).toContainText("Sample fix sub-tasks, deleted from Jira: LP-101");
  await expect(confirm).toContainText("Campaign name winter-flight");
  await confirm.getByRole("button", { name: "Remove sample" }).click();
  await expect(page.locator(".lp-sample .lp-notice")).toContainText("Sample removed: 5 link(s), 5 result(s)");
  await expect(page.locator(".lp-link")).toHaveCount(1);
  await expect(page.locator(".lp-link")).toHaveAttribute("data-verdict", "fail");
  await expect(page.getByRole("button", { name: "Load sample" })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
});

test("Malay text from the Jira locale, dark theme tokens, no sideways scroll", async ({ page }) => {
  await open(page, "checked", "theme=dark&locale=ms_MY");
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await expect(page.locator(".lp-lozenge")).toHaveText("Baiki sebelum lancar");
  await expect(page.getByRole("button", { name: "Cipta tugasan pembaikan" })).toBeVisible();
  const text = await page.locator(".lp-head__count").evaluate((e) => getComputedStyle(e).color);
  expect(text).toBe("rgb(159, 173, 188)"); // --ds-text-subtle, dark
  expect(await noOverflow(page)).toBe(true);
});

test("no sideways scroll at 320 px with a link open, in both themes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const theme of ["light", "dark"]) {
    await open(page, "checked", `theme=${theme}&locale=ms_MY`);
    await expand(link(page, "bad-utm"));
    await page.locator("details.lp-settings summary").click();
    await expect(page.locator('[data-check="utm"]').first()).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
  }
});
