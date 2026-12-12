# Contributing

Thanks for helping. Linkproof fetches public pages on behalf of Jira users, so changes to the fetch guards get extra scrutiny.

## Set up

Node.js 22. The Forge CLI is a devDependency (`npx forge`).

```sh
npm ci
npm run bina                                  # resolvers to dist/, Custom UI to static/*/build
npx vitest run tests/engine-*.test.ts         # the check engine
bash scripts/gerbang-ujian.sh                 # the full gate, as CI runs it
```

## Before you open a pull request

- `engine/` must not import Forge. The resolver, the tests and the site's checker share it.
- Thresholds and lists go in `config/checks.json`, not in code. After changing it or `locales/en.json`, run
  `node scripts/checks-doc.mjs --write`; a stale `docs/CHECKS.md` fails the tests.
- User-facing text goes in `locales/en.json` and `locales/ms.json` with the same keys (`node scripts/semak-i18n.mjs`).
- Panel colours come from Jira design tokens (`var(--ds-…)`), so the panel follows the light and dark themes.
- A change to the fetch guards needs a test that fails without your change.
- One topic per pull request; describe how you tested it.

## Reporting security issues

See [SECURITY.md](SECURITY.md). Please do not open a public issue for a security problem.
