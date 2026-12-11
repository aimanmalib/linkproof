// URL gate: every URL the engine fetches (the pasted link, each redirect hop, robots.txt, og:image) passes here first.
// Only http(s); no credentials; no IP literals; no internal host names. When the host can resolve names, the resolved
// addresses are checked too (isPrivateAddress), so a public name pointing at a private range is refused.
import { defaultConfig, type ChecksConfig } from "./config";

export type AdmitReason = "not-a-url" | "scheme-not-allowed" | "credentials-in-url" | "ip-literal" | "internal-host";
export type Admission = { ok: true; url: URL } | { ok: false; reason: AdmitReason };

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

export function admitUrl(raw: string, cfg: ChecksConfig = defaultConfig): Admission {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { ok: false, reason: "not-a-url" };
  }
  if (!cfg.guard.schemes.includes(url.protocol)) return { ok: false, reason: "scheme-not-allowed" };
  if (url.username || url.password) return { ok: false, reason: "credentials-in-url" };
  // WHATWG URL already turns 0x7f.1, 2130706433 and friends into dotted IPv4, and IPv6 into [..].
  const host = url.hostname.replace(/\.$/, "").toLowerCase();
  if (host.startsWith("[") || IPV4.test(host)) return { ok: false, reason: "ip-literal" };
  if (isInternalHost(host, cfg)) return { ok: false, reason: "internal-host" };
  return { ok: true, url };
}

export function isInternalHost(host: string, cfg: ChecksConfig = defaultConfig): boolean {
  const h = host.replace(/\.$/, "").toLowerCase();
  if (cfg.guard.requireDot && !h.includes(".")) return true;
  if (cfg.guard.blockedHosts.includes(h)) return true;
  return cfg.guard.blockedSuffixes.some((s) => h.endsWith(s));
}

function v4Private(ip: string): boolean {
  const [a = 0, b = 0, c = 0] = ip.split(".").map(Number);
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

/** True for loopback, private, link-local, CGNAT, multicast and reserved addresses (IPv4 and IPv6). */
export function isPrivateAddress(ip: string): boolean {
  const addr = ip.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (IPV4.test(addr)) return v4Private(addr);
  const mapped = addr.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped?.[1]) return v4Private(mapped[1]);
  if (addr === "::" || addr === "::1") return true;
  return /^(fc|fd|fe[89ab]|ff)/.test(addr);
}
