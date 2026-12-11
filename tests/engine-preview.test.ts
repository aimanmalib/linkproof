// The preview card data comes from the page's own tags (the panel draws the cards from it, L5).
import { describe, expect, it } from "vitest";
import { readMeta, readPreview } from "../engine";
import { html, withConfig } from "./helpers/fake-web";
import { defaultConfig } from "../engine";

const page = (head: string) => readMeta(html(head));
const at = "https://shop.example.com/launch";

describe("readPreview", () => {
  it("reads og tags, site name, card type and the host", () => {
    const p = readPreview(
      page(`<meta property="og:title" content="Spring sale"><meta property="og:description" content="Ten days only.">
        <meta property="og:image" content="https://cdn.example.com/a.png"><meta property="og:site_name" content="Shop">
        <meta name="twitter:card" content="summary_large_image"><title>Other</title>`),
      at,
      defaultConfig,
    );
    expect(p).toEqual({
      host: "shop.example.com",
      title: "Spring sale",
      description: "Ten days only.",
      image: "https://cdn.example.com/a.png",
      siteName: "Shop",
      card: "summary_large_image",
    });
  });

  it("falls back to twitter:title, then the page title, and to the plain meta description", () => {
    expect(readPreview(page(`<meta name="twitter:title" content="TW">`), at, defaultConfig).title).toBe("TW");
    const p = readPreview(page(`<title>Page title</title><meta name="description" content="Plain">`), at, defaultConfig);
    expect(p.title).toBe("Page title");
    expect(p.description).toBe("Plain");
  });

  it("keeps the image only when it is an absolute https address", () => {
    expect(readPreview(page(`<meta property="og:image" content="/rel.png">`), at, defaultConfig).image).toBeUndefined();
    expect(readPreview(page(`<meta property="og:image" content="http://cdn.example.com/a.png">`), at, defaultConfig).image).toBeUndefined();
    expect(readPreview(page(`<meta property="og:image" content="javascript:alert(1)">`), at, defaultConfig).image).toBeUndefined();
  });

  it("clips long text to text.previewMaxChars", () => {
    const cfg = withConfig((c) => (c.text.previewMaxChars.value = 10));
    const p = readPreview(page(`<meta property="og:title" content="${"a".repeat(40)}">`), at, cfg);
    expect([...p.title!]).toHaveLength(10);
    expect(p.title!.endsWith("…")).toBe(true);
  });

  it("has only the host when the page carries no share tags", () => {
    expect(readPreview(page(""), at, defaultConfig)).toEqual({ host: "shop.example.com" });
  });
});
