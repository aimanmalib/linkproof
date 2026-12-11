import { describe, expect, it } from "vitest";
import { admitUrl, isInternalHost, isPrivateAddress } from "../engine/guard";
import { withConfig } from "./helpers/fake-web";

const reason = (u: string) => {
  const a = admitUrl(u);
  return a.ok ? "ok" : a.reason;
};

describe("admitUrl security gate", () => {
  it("refuses file:, ftp:, data: and javascript:", () => {
    for (const u of ["file:///etc/passwd", "ftp://example.org/x", "data:text/html,hi", "javascript:alert(1)"]) {
      expect(reason(u)).toBe("scheme-not-allowed");
    }
  });

  it("refuses IPv4 literals in every spelling the URL parser normalises", () => {
    for (const u of ["https://127.0.0.1/", "https://8.8.8.8/", "http://2130706433/", "http://0x7f.0.0.1/", "http://127.1/"]) {
      expect(reason(u)).toBe("ip-literal");
    }
  });

  it("refuses IPv6 literals", () => {
    expect(reason("https://[::1]/")).toBe("ip-literal");
    expect(reason("https://[2606:4700::1111]/")).toBe("ip-literal");
  });

  it("refuses internal host names, with or without a trailing dot", () => {
    for (const u of ["http://localhost:3000/", "https://localhost./", "https://printer.local/", "https://db.internal/", "https://intranet/", "https://router.home.arpa/"]) {
      expect(reason(u)).toBe("internal-host");
    }
  });

  it("refuses links carrying credentials", () => {
    expect(reason("https://user:pw@example.org/")).toBe("credentials-in-url");
  });

  it("admits ordinary public links", () => {
    expect(reason("https://shop.example.org/sale?utm_source=x")).toBe("ok");
    expect(reason("http://example.org")).toBe("ok"); // http is admitted here; the runner checks the https version (D11)
  });

  it("reads the blocked suffixes from config", () => {
    const cfg = withConfig((c) => c.guard.blockedSuffixes.push(".example"));
    expect(isInternalHost("shop.example", cfg)).toBe(true);
    expect(isInternalHost("shop.example")).toBe(false);
  });
});

describe("isPrivateAddress (after name resolution)", () => {
  it.each(["10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "127.0.0.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"])(
    "%s is private",
    (ip) => expect(isPrivateAddress(ip)).toBe(true),
  );

  it.each(["8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700::1111", "::ffff:1.1.1.1"])("%s is public", (ip) => {
    expect(isPrivateAddress(ip)).toBe(false);
  });
});
