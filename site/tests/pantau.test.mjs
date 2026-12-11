// deploy/pantau.sh: the hourly demo-page monitor must go RED when a page is down or loses its planted defect.
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../deploy/pantau.sh", import.meta.url));
const env = readFileSync(new URL("../deploy/site.env", import.meta.url), "utf8");
const paths = ["/", "/robots.txt", ...(env.match(/^ALIVE_PATHS="([^"]*)"/m)?.[1] ?? "").split(/\s+/).filter(Boolean)];

function healthy(path, res) {
  if (path === "/demo/noindex") res.setHeader("X-Robots-Tag", "noindex");
  if (path === "/robots.txt") return res.end("User-Agent: x\nDisallow: /demo/robots-blocked\n");
  if (path === "/demo/good") return res.end('<meta property="og:image" content="https://x/y.png">');
  res.end("ok");
}

async function run(handler) {
  const srv = http.createServer((req, res) => (paths.includes(req.url) ? handler(req.url, res) : ((res.statusCode = 404), res.end())));
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const site = `http://127.0.0.1:${srv.address().port}`;
  try {
    return await new Promise((resolve) => {
      execFile("bash", [script], { env: { ...process.env, PANTAU_SITE: site, PANTAU_KERING: "1", PANTAU_TRIES: "1" } },
        (err, stdout) => resolve({ code: err ? err.code : 0, out: stdout }));
    });
  } finally {
    srv.close();
  }
}

test("site.env lists the five demo pages", () => {
  for (const id of ["good", "no-image", "noindex", "robots-blocked", "bad-utm"]) assert.ok(paths.includes(`/demo/${id}`), id);
});

test("healthy demo site passes", async () => {
  const r = await run(healthy);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /^LULUS/);
});

test("a demo page that is down fails", async () => {
  const r = await run((p, res) => (p === "/demo/bad-utm" ? ((res.statusCode = 503), res.end()) : healthy(p, res)));
  assert.equal(r.code, 1);
  assert.match(r.out, /\/demo\/bad-utm=503/);
});

test("noindex page that lost its X-Robots-Tag fails", async () => {
  const r = await run((p, res) => (p === "/demo/noindex" ? res.end("ok") : healthy(p, res)));
  assert.equal(r.code, 1);
  assert.match(r.out, /lost X-Robots-Tag/);
});

test("robots.txt that lost the robots-blocked rule fails", async () => {
  const r = await run((p, res) => (p === "/robots.txt" ? res.end("User-Agent: *\nAllow: /\n") : healthy(p, res)));
  assert.equal(r.code, 1);
  assert.match(r.out, /lost the robots-blocked rule/);
});
