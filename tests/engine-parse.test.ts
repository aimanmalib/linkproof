// HTML tag reader and image header reader.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decodeEntities, first, readMeta } from "../engine/html";
import { imageSize } from "../engine/image-size";

describe("readMeta", () => {
  it("reads property and name tags in any quoting style", () => {
    const m = readMeta(`<meta property="og:title" content="A"><meta name='twitter:card' content='summary'><meta property=og:image content=https://x.org/i.png>`);
    expect(first(m, "og:title")).toBe("A");
    expect(first(m, "twitter:card")).toBe("summary");
    expect(first(m, "og:image")).toBe("https://x.org/i.png");
  });

  it("decodes entities in values", () => {
    expect(first(readMeta(`<meta property="og:title" content="Tom &amp; Jerry&#39;s &#x2014; sale">`), "og:title")).toBe("Tom & Jerry's — sale");
    expect(decodeEntities("&bogus; &#0;")).toBe("&bogus; &#0;");
  });

  it("ignores tags inside scripts, styles, templates and comments (nothing on the page runs)", () => {
    const m = readMeta(`<script>document.write('<meta property="og:title" content="fake">')</script>
      <!-- <meta name="robots" content="noindex"> --><template><meta property="og:image" content="t"></template>
      <meta property="og:title" content="real">`);
    expect(m.meta.get("og:title")).toEqual(["real"]);
    expect(m.meta.has("robots")).toBe(false);
    expect(m.meta.has("og:image")).toBe(false);
  });

  it("reads <title> and the canonical link", () => {
    const m = readMeta(`<title>\n  Winter   sale &amp; more </title><link rel="alternate canonical" href="https://x.org/c">`);
    expect(m.title).toBe("Winter sale & more");
    expect(m.canonical).toBe("https://x.org/c");
  });
});

const be = (n: number, len: number) => Array.from({ length: len }, (_, i) => (n >> (8 * (len - 1 - i))) & 0xff);
const le = (n: number, len: number) => Array.from({ length: len }, (_, i) => (n >> (8 * i)) & 0xff);
const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(parts.flatMap((p) => (typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p)));

describe("imageSize", () => {
  it("reads the real demo PNG", () => {
    const png = new Uint8Array(readFileSync(new URL("../site/public/demo/assets/winter-flight.png", import.meta.url)));
    expect(imageSize(png)).toEqual({ kind: "png", mime: "image/png", width: 1200, height: 630 });
  });

  it("walks JPEG segments to the frame header", () => {
    const app0 = [0xff, 0xe0, ...be(16, 2), ...new Array(14).fill(0)];
    const sof2 = [0xff, 0xc2, ...be(17, 2), 8, ...be(630, 2), ...be(1200, 2), 3, ...new Array(9).fill(0)];
    expect(imageSize(bytes([0xff, 0xd8], app0, sof2))).toMatchObject({ kind: "jpeg", width: 1200, height: 630 });
  });

  it("reads GIF", () => {
    expect(imageSize(bytes("GIF89a", le(320, 2), le(240, 2), [0, 0, 0]))).toMatchObject({ kind: "gif", width: 320, height: 240 });
  });

  it("reads all three WebP layouts", () => {
    const riff = (chunk: string, body: number[]) => bytes("RIFF", le(100, 4), "WEBP", chunk, le(body.length, 4), body, new Array(8).fill(0));
    expect(imageSize(riff("VP8X", [0, 0, 0, 0, ...le(1199, 3), ...le(629, 3)]))).toMatchObject({ width: 1200, height: 630 });
    expect(imageSize(riff("VP8 ", [0, 0, 0, 0x9d, 0x01, 0x2a, ...le(800, 2), ...le(418, 2)]))).toMatchObject({ width: 800, height: 418 });
    // VP8L: 14-bit width-1 and height-1 packed little-endian after the 0x2f signature.
    const w = 400 - 1, h = 300 - 1, packed = w | (h << 14);
    expect(imageSize(riff("VP8L", [0x2f, ...le(packed, 4)]))).toMatchObject({ width: 400, height: 300 });
  });

  it("returns null for anything else", () => {
    expect(imageSize(bytes("<html>not an image</html>"))).toBeNull();
    expect(imageSize(new Uint8Array())).toBeNull();
  });
});
