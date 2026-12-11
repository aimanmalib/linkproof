#!/usr/bin/env node
// Every locale file must carry exactly the same keys as locales/en.json, and no empty strings.
// Exit 1 on any difference. Usage: node scripts/semak-i18n.mjs [dir]
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "locales";
const flat = (obj, pre = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? flat(v, `${pre}${k}.`) : [[`${pre}${k}`, v]],
  );
const load = (f) => new Map(flat(JSON.parse(readFileSync(join(dir, f), "utf8"))));

const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
if (!files.includes("en.json")) {
  console.error(`${dir}/en.json missing`);
  process.exit(1);
}
const base = load("en.json");
let bad = 0;
for (const f of files) {
  const cur = load(f);
  for (const k of base.keys()) if (!cur.has(k)) (bad++, console.error(`${f}: missing ${k}`));
  for (const [k, v] of cur) {
    if (!base.has(k)) (bad++, console.error(`${f}: extra ${k}`));
    if (typeof v === "string" && v.trim() === "") (bad++, console.error(`${f}: empty ${k}`));
  }
}
if (bad) process.exit(1);
console.log(`i18n ok: ${files.length} files, ${base.size} keys`);
