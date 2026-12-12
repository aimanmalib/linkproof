import { readFileSync } from "node:fs";
import { join } from "node:path";
import { request } from "@playwright/test";
import { LIVE, STATE } from "../../playwright.hidup.config";

// Opens the preview the way a judge's link does (GET /?preview=<token> → 303 + cookie) and saves that cookie for the specs.
// The token never appears in output: any failure is reported without the URL.
export default async function setup() {
  let token = "";
  try {
    token = readFileSync(join(__dirname, "..", "..", "deploy", "preview.token"), "utf8").trim();
  } catch {
    throw new Error("deploy/preview.token missing: the live preview cannot be opened");
  }
  if (!token) throw new Error("deploy/preview.token is empty");
  const ctx = await request.newContext({ baseURL: LIVE });
  let status = 0;
  let location = "";
  try {
    const res = await ctx.get(`/?preview=${encodeURIComponent(token)}`, { maxRedirects: 0 });
    status = res.status();
    location = res.headers()["location"] ?? "";
  } catch {
    await ctx.dispose();
    throw new Error("preview request to the live origin failed (URL withheld: it carries the token)");
  }
  if (status !== 303 || location.includes("preview=")) {
    await ctx.dispose();
    throw new Error(`preview grant expected 303 to a clean address, got ${status}`);
  }
  await ctx.storageState({ path: STATE });
  await ctx.dispose();
}
