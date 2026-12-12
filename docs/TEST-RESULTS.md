# Linkproof: test results

Live results of the installed app. Expected numbers = `docs/JUDGES.md` «Numbers you should see» (generated from
`tests/golden/`). Forge proof = `docs/bukti/j2/forge.txt`.

## Installations (J2, 12 Dec 2026)

| App | Environment | Site | Version | Proof |
|---|---|---|---|---|
| Judges' app `bb68df2b…` (Sharing link, no licence) | production | one-atlas-asus | 2 | `forge install list`, Up-to-date |
| Judges' app `bb68df2b…` | development | one-atlas-asus | 4 (4.1.0, no web trigger) | `forge install list`, Up-to-date |
| Listing app `d528bd8f…` (D48) | production | not installed | 2 | `forge deploy list -e production` |
| Judges' app, through the Sharing link | production | sasateguh-dev | — | pending: wakil items `k-104f2813` (link) → `k-b5b88b2e` (install + H1) |

## H1: install link to first share card (target ≤ 2 min)

Pending `k-b5b88b2e`: time from opening the install link on sasateguh-dev to the first share card, with screenshots in
`docs/bukti/h1/`.

## Five demo links on two sites

| Demo page | Expected (JUDGES.md) | one-atlas-asus (production) | sasateguh-dev (Sharing link) |
|---|---|---|---|
| `/demo/good` | Pass, 7 of 7 | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/no-image` | Fail, preview image | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/noindex` | Fail, search indexing | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/robots-blocked` | Fail, robots.txt and preview bots | pending `k-b5b88b2e` | pending `k-b5b88b2e` |
| `/demo/bad-utm` | Fail, UTM tags | pending `k-b5b88b2e` | pending `k-b5b88b2e` |

The same five links ran through the deployed check function on development version 4 (gate G, D43): all five matched the
golden files (`docs/bukti/g/`). Production runs the same commit without the web trigger (D47), so the browser rows above are
filled by wakil item `k-b5b88b2e` (both sites), not by the agent.
