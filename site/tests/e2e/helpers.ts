import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page, type Request } from "@playwright/test";
import { isPlayerTraffic } from "./player-traffic";
import { videoEmbed } from "../../lib/config";

const read = (file: string) => JSON.parse(readFileSync(join(__dirname, "..", "..", file), "utf8"));
export const en = read("messages/en.json");
export const ms = read("messages/ms.json");
export const config = read("kit.config.json");
export const demoPages = read("data/demo-pages.json");
/** The Jira app's own text (root locales/), which the checker shows for check names, verdicts, reasons and fixes. */
export const app = { en: read("../locales/en.json"), ms: read("../locales/ms.json") };

/** Fill `{name}`-style placeholders the way lib/i18n.ts does. */
export const fill = (text: string, vars: Record<string, string | number> = {}) => {
  const all: Record<string, string | number> = { name: config.name, event: config.event, ...vars };
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => String(all[key] ?? whole));
};

/** Collects console errors, page errors and failed requests; call `expectClean()` at the end of a test. */
/** Origin of the embedded video player when kit.config.json sets `video` (lib/config.ts videoEmbed), else null. */
const playerOrigin = (() => {
  const embed = videoEmbed(config.video ?? "");
  return embed ? new URL(embed).origin : null;
})();

/** True for traffic the third-party player frame makes on its own (its logging, ads and media calls are not the site's). */
export function fromPlayer(frameUrl: string, page: Page): boolean {
  return isPlayerTraffic({ url: "", frameUrl, mainFrameUrl: page.mainFrame().url(), inMainFrame: false, navigation: false }, playerOrigin);
}

/** fromPlayer for a whole request, which also covers the player document load cut short by navigation. */
function requestFromPlayer(r: Request, page: Page): boolean {
  const frame = r.frame();
  return isPlayerTraffic(
    { url: r.url(), frameUrl: frame.url(), mainFrameUrl: page.mainFrame().url(), inMainFrame: frame === page.mainFrame(),
      navigation: r.isNavigationRequest(), failure: r.failure()?.errorText },
    playerOrigin,
  );
}

export function watch(page: Page) {
  const problems: string[] = [];
  const siteOrigin = () => new URL(page.mainFrame().url()).origin;
  // console text from a script on another origin only comes from inside the player frame: the site loads no third-party script.
  const foreign = (url: string) => playerOrigin !== null && URL.canParse(url) && new URL(url).origin !== siteOrigin();
  // A route prefetch (?_rsc=) cut short by navigation: Chromium reports a failed request, WebKit a page error.
  // The kit's own links do not prefetch; this keeps the watcher honest if an entry adds one that does.
  const prefetchCut = (text: string) => text.includes("_rsc=") && /cancel|abort|access control checks/i.test(text);
  page.on("console", (m) => m.type() === "error" && !prefetchCut(m.text()) && !foreign(m.location().url) && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => !prefetchCut(e.message) && problems.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => {
    const why = r.failure()?.errorText ?? "";
    if (prefetchCut(`${r.url()} ${why}`) || requestFromPlayer(r, page)) return;
    problems.push(`requestfailed: ${r.url()} ${why}`);
  });
  page.on("response", (r) => r.status() >= 400 && !fromPlayer(r.frame().url(), page) && problems.push(`http ${r.status()}: ${r.url()}`));
  return { expectClean: () => expect(problems).toEqual([]) };
}

export const TOUCH_MIN = 44; // CSS px, WCAG 2.5.5

/** Visual floor for one rendered page: nothing wider than the viewport, nothing tappable smaller than 44 px. */
export async function expectFloor(page: Page) {
  const result = await page.evaluate((min) => {
    const root = document.documentElement;
    const small: string[] = [];
    document.querySelectorAll("a, button, input:not([type=hidden]), select, textarea, summary, label:has(input)").forEach((el) => {
      const box = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (!box.width || !box.height || style.visibility === "hidden") return;
      if (el.closest(".sr-only") || el.closest("[aria-hidden=true]") || el.closest("[data-sonner-toaster]")) return;
      if (el.matches("input[type=radio], input[type=checkbox]")) return; // measured through their label
      if (el.matches("a") && style.display.startsWith("inline") && el.closest("p, li, dd")) return; // links inside a sentence
      if (box.height < min - 0.5 || box.width < min - 0.5) {
        small.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}" ${Math.round(box.width)}x${Math.round(box.height)}`);
      }
    });
    // Name what sticks out, so a failure says which element to fix instead of only how many pixels.
    const wide = [...document.querySelectorAll("body *")]
      .map((el) => ({ el, right: el.getBoundingClientRect().right }))
      .filter((x) => x.right > root.clientWidth + 0.5)
      .sort((a, b) => b.right - a.right)
      .slice(0, 6)
      .map((x) => `${x.el.tagName.toLowerCase()}.${String(x.el.className).split(" ").slice(0, 4).join(".")} right=${Math.round(x.right)} "${(x.el.textContent ?? "").trim().slice(0, 24)}"`);
    const overflow = root.scrollWidth - root.clientWidth;
    return { overflow, wide: overflow > 0 ? wide : [], small };
  }, TOUCH_MIN);
  expect(result.wide, `horizontal overflow of ${result.overflow}px`).toEqual([]);
  expect(result.overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
  expect(result.small, "touch targets under 44 px").toEqual([]);
}

/**
 * No word inside `selector` is split across lines. A word laid out on two lines has client rects on two different tops;
 * the floor's overflow check cannot see this (the cell is narrow, not wide), so "Result" read R/e/s/ul/t and still passed.
 */
export async function expectWordsWhole(page: Page, selector: string) {
  const broken = await page.evaluate((sel) => {
    const out: string[] = [];
    const roots = [...document.querySelectorAll(sel)];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        for (const m of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, m.index!);
          range.setEnd(node, m.index! + m[0].length);
          const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
          if (tops.size > 1) out.push(`"${m[0]}" on ${tops.size} lines`);
        }
      }
    }
    return { roots: roots.length, out };
  }, selector);
  expect(broken.roots, `elements matching ${selector}`).toBeGreaterThan(0);
  expect(broken.out, `words broken across lines in ${selector}`).toEqual([]);
}

/**
 * Wait for the checker's first run (it fetches a demo page on arrival) before leaving or resizing the page. A fetch cut short
 * by navigation is reported by WebKit as a page error ("due to access control checks"); on the live origin the round trip is
 * long enough for the floor test to cut it every time (W2h, D54). Pages without the checker return at once.
 */
export async function settle(page: Page) {
  const result = page.getByTestId("checker-result");
  if (await result.count()) await expect(result).not.toHaveAttribute("data-state", "running");
}
