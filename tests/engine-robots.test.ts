// RFC 9309 behaviour of the engine's own robots.txt parser (cases follow the RFC text, not another library's code).
import { describe, expect, it } from "vitest";
import { parseRobots, productToken, robotsAllows } from "../engine/robots";
import { robotsTxt } from "./helpers/demo-site";
import demoPages from "../site/data/demo-pages.json";

const allows = (txt: string, agent: string, path: string) => robotsAllows(parseRobots(txt), agent, path).allowed;

describe("robots.txt (RFC 9309)", () => {
  it("longest match wins", () => {
    const txt = "User-agent: *\nAllow: /\nDisallow: /shop\nAllow: /shop/sale";
    expect(allows(txt, "Bot", "/shop/cart")).toBe(false);
    expect(allows(txt, "Bot", "/shop/sale/1")).toBe(true);
  });

  it("allow wins a tie of equal length", () => {
    expect(allows("User-agent: *\nDisallow: /page\nAllow: /page", "Bot", "/page")).toBe(true);
  });

  it("supports * and the $ end anchor", () => {
    const txt = "User-agent: *\nDisallow: /*.pdf$\nDisallow: /tmp*/x";
    expect(allows(txt, "Bot", "/files/a.pdf")).toBe(false);
    expect(allows(txt, "Bot", "/files/a.pdf?v=1")).toBe(true);
    expect(allows(txt, "Bot", "/tmp-old/x")).toBe(false);
  });

  it("uses the crawler's own group and ignores * when it has one", () => {
    const txt = "User-agent: *\nDisallow: /\n\nUser-agent: Twitterbot\nAllow: /";
    expect(allows(txt, "Twitterbot", "/a")).toBe(true);
    expect(allows(txt, "LinkedInBot", "/a")).toBe(false);
  });

  it("merges every group that names the crawler", () => {
    const txt = "User-agent: slackbot\nDisallow: /a\n\nUser-agent: other\nDisallow: /\n\nUser-agent: Slackbot\nDisallow: /b";
    expect(allows(txt, "Slackbot", "/a")).toBe(false);
    expect(allows(txt, "Slackbot", "/b")).toBe(false);
    expect(allows(txt, "Slackbot", "/c")).toBe(true);
  });

  it("matches product tokens case-insensitively and ignores versions on the line", () => {
    expect(productToken("Twitterbot/1.0")).toBe("twitterbot");
    expect(allows("User-agent: TWITTERBOT/1.0\nDisallow: /", "twitterbot", "/x")).toBe(false);
  });

  it("starts a new group at a user-agent line after rules, and shares rules across stacked agents", () => {
    const txt = "User-agent: a\nUser-agent: b\nDisallow: /x\nUser-agent: c\nDisallow: /y";
    expect(allows(txt, "b", "/x")).toBe(false);
    expect(allows(txt, "b", "/y")).toBe(true);
    expect(allows(txt, "c", "/x")).toBe(true);
  });

  it("ignores rules before any user-agent, empty Disallow, comments and other records", () => {
    const txt = "Disallow: /\n# hi\nUser-agent: * # all\nDisallow:\nSitemap: https://x.org/s.xml\nCrawl-delay: 5";
    expect(allows(txt, "Bot", "/anything")).toBe(true);
  });

  it("always allows /robots.txt itself, and everything when no group applies", () => {
    expect(allows("User-agent: *\nDisallow: /", "Bot", "/robots.txt")).toBe(true);
    expect(allows("User-agent: other\nDisallow: /", "Bot", "/x")).toBe(true);
  });

  it("compares percent-encoded and non-ASCII paths octet for octet", () => {
    expect(allows("User-agent: *\nDisallow: /café", "Bot", "/caf%c3%a9/menu")).toBe(false);
  });

  it("on the site's own robots.txt, blocks preview bots from the robots-blocked page only (D22)", () => {
    const groups = parseRobots(robotsTxt());
    for (const bot of demoPages.previewBots) {
      expect(robotsAllows(groups, bot, "/demo/robots-blocked?utm_source=a").allowed).toBe(false);
      for (const id of ["good", "no-image", "noindex", "bad-utm"]) expect(robotsAllows(groups, bot, `/demo/${id}`).allowed).toBe(true);
      expect(robotsAllows(groups, bot, "/").allowed).toBe(true);
    }
  });
});
