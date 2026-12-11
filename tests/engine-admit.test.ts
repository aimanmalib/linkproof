import { describe, expect, it } from "vitest";
import { admitUrl } from "../engine/index";

describe("admitUrl", () => {
  it("accepts http and https", () => {
    expect(admitUrl("https://example.org/a?utm_source=x").ok).toBe(true);
    expect(admitUrl(" http://example.org ").ok).toBe(true);
  });

  it("rejects other schemes and junk", () => {
    expect(admitUrl("file:///etc/passwd")).toEqual({ ok: false, reason: "scheme-not-allowed" });
    expect(admitUrl("javascript:alert(1)")).toEqual({ ok: false, reason: "scheme-not-allowed" });
    expect(admitUrl("not a url")).toEqual({ ok: false, reason: "not-a-url" });
  });
});
