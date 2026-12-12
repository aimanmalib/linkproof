## What and why

## How I tested it

- [ ] `npx vitest run` for the files this touches
- [ ] `bash scripts/gerbang-ujian.sh` (the full gate, as CI runs it)
- [ ] If this touches the fetch guards: a test that fails without this change
- [ ] If this changes `config/checks.json` or `locales/en.json`: `node scripts/checks-doc.mjs --write`
