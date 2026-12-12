import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { E2E_PREVIEW_TOKEN, PRE_PORT } from "../../playwright.config";
import { en, expectFloor, ms, watch } from "./helpers";

// The launch switch with an injected clock: PRE runs before site.publicAt, the default baseURL after it.
const PRE = `http://127.0.0.1:${PRE_PORT}`;
const demo = JSON.parse(readFileSync(join(__dirname, "..", "..", "data", "demo-pages.json"), "utf8"));
const NARROW = { width: 320, height: 640 };
const FLOOR_H2 = ["Launching 22 December", "Built on Atlassian Forge", "Who it is for", "Source and licence"];

const isWaiting = (page: Page) => expect(page.getByRole("heading", { level: 1 })).toHaveText(en.launch.title);

test("before launch: / is the waiting page, noindex, with a full share card in the raw HTML", async ({ page, request }) => {
  const raw = await request.get(`${PRE}/`);
  expect(raw.status()).toBe(200);
  expect(raw.headers()["x-robots-tag"]).toBe("noindex");
  const html = await raw.text();
  expect(html).toMatch(/<meta name="robots" content="noindex/);
  expect(html).toMatch(/<meta name="description" content="[^"]{40,}"/);
  expect(html).toMatch(/<meta property="og:title" content="[^"]+"/);
  expect(html).toMatch(/<meta name="twitter:card" content="summary_large_image"/);
  const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
  expect(og).toMatch(/^https:\/\//);
  const image = await request.get(`${PRE}${new URL(og).pathname}`);
  expect(image.status()).toBe(200);
  expect((await image.body()).length).toBeLessThanOrEqual(300 * 1024);
  expect(html).toMatch(/rel="icon"/);

  const log = watch(page);
  await page.goto(`${PRE}/`);
  await isWaiting(page);
  await expect(page.locator("header img")).toBeVisible(); // brand mark
  const h2 = await page.getByRole("heading", { level: 2 }).allTextContents();
  for (const title of FLOOR_H2) expect(h2).toContain(title);
  await expect(page.locator("[data-check]")).toHaveCount(5);
  await expect(page.locator("[data-result=pass]")).toHaveCount(5); // /demo/good passes everything
  await expect(page.getByTestId("demo-list").getByRole("link")).toHaveCount(demo.pages.length);
  await expectFloor(page);

  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ms.launch.title);
  await page.setViewportSize(NARROW);
  await expectFloor(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expectFloor(page);
  log.expectClean();
});

test("before launch: privacy and support are open, indexable, linked from the footer, in both languages", async ({ page }) => {
  const log = watch(page);
  for (const kind of ["privacy", "support"] as const) {
    const response = await page.goto(`${PRE}/${kind}`);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"]).toBeUndefined();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(en[kind].title);
    await expect(page.getByTestId(`policy-${kind}`).getByRole("heading", { level: 2 })).toHaveCount(Object.keys(en[kind].rows).length + 1);
    await expectFloor(page);
  }
  await page.goto(`${PRE}/`);
  await page.getByRole("contentinfo").getByRole("link", { name: en.privacy.title }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.getByRole("button", { name: "BM" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(ms.privacy.title);
  await page.setViewportSize(NARROW);
  await expectFloor(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expectFloor(page);
  log.expectClean();
});

test("before launch: every full-site page shows the waiting page", async ({ page }) => {
  for (const path of ["/judges", "/anything"]) {
    const response = await page.goto(`${PRE}${path}`);
    expect(response?.headers()["x-robots-tag"]).toBe("noindex");
    await isWaiting(page);
  }
});

test("before launch: the preview token opens the full site and leaves the address clean", async ({ page }) => {
  await page.goto(`${PRE}/?preview=wrong-token`);
  await isWaiting(page);
  await page.goto(`${PRE}/judges?preview=${E2E_PREVIEW_TOKEN}`);
  expect(new URL(page.url()).pathname).toBe("/judges");
  expect(page.url()).not.toContain("preview=");
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(en.launch.title);
  await page.goto(`${PRE}/`);
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(en.launch.title);
});

test("after launch: the full site is public, indexable, and /launch goes home", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.headers()["x-robots-tag"]).toBeUndefined();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(en.launch.title);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await page.goto("/launch");
  expect(new URL(page.url()).pathname).toBe("/");
});

for (const server of [PRE, ""]) {
  test(`demo pages are open ${server ? "before" : "after"} launch, each with its one defect`, async ({ request, baseURL }) => {
    const origin = server || baseURL;
    for (const { id } of demo.pages) {
      const r = await request.get(`${origin}${demo.base}/${id}`, { maxRedirects: 0 });
      expect(r.status(), id).toBe(200);
      expect(r.headers()["x-robots-tag"], id).toBe(id === "noindex" ? "noindex" : undefined);
      const html = await r.text();
      expect(html, id).toContain("Fictional campaign page");
      expect(/property="og:image"/.test(html), id).toBe(id !== "no-image");
    }
    expect((await request.get(`${origin}${demo.base}`)).status()).toBe(200);
    expect((await request.get(`${origin}${demo.image}`)).status()).toBe(200);

    const robots = await (await request.get(`${origin}/robots.txt`)).text();
    expect(robots).toMatch(new RegExp(`Disallow: ${demo.base}/robots-blocked\\b`));
    for (const bot of demo.previewBots) expect(robots).toContain(`User-Agent: ${bot}`);
  });
}

test("demo pages pass the floor on a narrow screen", async ({ page }) => {
  const log = watch(page);
  await page.setViewportSize(NARROW);
  for (const path of [demo.base, ...demo.pages.map((p: { id: string }) => `${demo.base}/${p.id}`)]) {
    await page.goto(`${PRE}${path}`);
    await expectFloor(page);
  }
  log.expectClean();
});
