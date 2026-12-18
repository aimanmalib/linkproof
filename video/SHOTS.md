# Video shots (final cut, N8)

The film follows the storyboard in the pre-submission review (120 to 170 s; this cut is 144.7 s, `video/filem.json`). Every
product picture is either a real capture inside Jira on the build site `one-atlas-asus.atlassian.net` (`j-*.png`, cropped from
`docs/bukti/` by `python3 video/potong.py`, boxes in `video/potong.json`) or the real panel on the preview harness running the real
engine against the live demo pages (`p-*.png`, `video/tangkap.py`). Scenes without a product picture are type only: no diagrams of
the product.

## Running order

| Scene | Seconds | What it shows | Picture now | Source |
|---|---|---|---|---|
| buka | 0–5.6 | A shared campaign link whose card is empty | drawn | — |
| masalah | 5.6–14.0 | The three mistakes found after sharing | drawn | — |
| panel | 14.0–28.0 | Empty panel, then the campaign work item in Jira after **Load sample**: «Fix before launch», 5 of 5 links checked, share card | `p-kosong.png` → `j-panel.png` | harness → `h1/one-atlas-asus-prod-1-load-sample.png` (production) |
| gambar | 28.0–35.0 | `/demo/no-image` expanded: no preview image | `j-no-image.png` | `n8/01-no-image.png` (production, butir `k-9f0f3d7b`) |
| robots | 35.0–47.8 | `/demo/robots-blocked` expanded: robots.txt blocks 7 preview bots | `j-robots-blocked.png` | `n8/02-robots-blocked.png` (production) |
| utm | 47.8–55.4 | `/demo/bad-utm` expanded: `utm_sorce` | `j-bad-utm.png` | `n8/03-bad-utm.png` (production) |
| fix | 55.4–66.0 | **Create fix tasks** confirm list, then «Created DESIGN-8, DESIGN-9, DESIGN-10, DESIGN-11.» | `j-fix-confirm.png` → `j-fix.png` | `n8/04-fix-confirm.png` (production) → `h1/one-atlas-asus-fix-1-dicipta.png` |
| tahan | 66.0–76.0 | The move to Launch refused; Jira's «Transition failed» flag with the validator message | `j-tahan.png` (avatar blurred, `kabur` in `potong.json`), `j-tahan-flag.png` | `r2/wakil-validator.png` (butir `k-d2ddc2ac`, DEV app on DESIGN-2); shot 5 skipped: the production MOBL workflow has no Linkproof validator (`n8/catatan-05-06.txt`) |
| rovo | 76.0–86.0 | The Linkproof agent in Rovo answering «is this link ready to share?» | `j-rovo.png` | `rovo/soalan-1.png` (butir `k-06dbbe15`) |
| mcp | 86.0–95.4 | An MCP client calls `check_link` on the production app: verdict, reason, fix | `j-mcp.png` (client header and logo cropped out) | `n8/mcp-check-link.png` (butir `k-49166f27`) |
| ringkasan | 95.4–104.4 | Project page: campaign links in MOBL, Failing 4 | `j-ringkasan.png` | `n8/06-ringkasan.png` (production, butir `k-66754a52`) |
| ukur | 104.4–112.4 | 10 of 19 live public pages of our own failed a check | type | `docs/TEST-RESULTS.md` «Real pages» |
| forge | 112.4–124.4 | Forge modules and guards | type | `manifest.yml` |
| had | 124.4–137.8 | Limits, and how to try it | type | README «Limits», `docs/JUDGES.md` |
| tutup | 137.8–144.7 | Name, line, address | type | — |

The harness (`p-kosong.png`) is left only for the empty panel before **Load sample**; every other product picture is a
production capture. N8: `docs/bukti/n8/` holds the captures and the capturer's notes.

## Wanted captures (butir wakil, see NEXT.md)

Rules for every capture:

- PNG of the whole page area, exactly 1920 × 1080, browser zoom 125 %, light theme.
- `one-atlas-asus.atlassian.net`, the **production** app (no «DEV» label next to «Linkproof»), work item MOBL-53 «Marketing
  Campaign Launch» with the sample loaded (**Load sample** if the panel is empty).
- Collapse the left sidebar first. No open menu, notification or tooltip except the one the shot asks for. No e-mail address or
  personal name in view (scroll or close the details column if one shows).
- Never edit a picture. If the screen says something other than the words below, capture it as it is and write down what it says.
- Beside the pictures, `catatan.txt`: one line per file with file name, UTC time and what the screen showed.

Save to `~/hackathon/entri/2026-codegeist-2026/bukti/linkproof-syot-akhir/`.

### `01-no-image.png`

Expand the `/demo/no-image` row in the Linkproof panel and scroll so that the share card and the check list are both in view.

Must be readable: «Preview image» · «Fail» · «No og:image»

### `02-robots-blocked.png`

Expand the `/demo/robots-blocked` row; scroll to the check list.

Must be readable: «robots.txt and preview bots» · «blocks 7 preview bot(s)»

### `03-bad-utm.png`

Expand the `/demo/bad-utm` row; scroll to the check list.

Must be readable: «UTM tags» · «utm_sorce»

### `04-fix-confirm.png`

Select **Create fix tasks** and stop at the confirm list. Do not confirm (the sub-tasks from 13 Dec already exist; confirming again
adds none, which is fine if it happens).

Must be readable: «Create fix tasks» · the list of sub-tasks · the confirm button

### `05-tahan.png`

On MOBL-53, move the work item to the launch status (the transition that carries the Linkproof validator) while the sample links
still fail. Capture with Jira's «Transition failed» flag open, bottom left, and the work item still in its old status.

Must be readable: «Transition failed» · «campaign links fail Linkproof checks» · the old status · «Fix before launch» in the panel ·
no «DEV» next to «Linkproof». If the production workflow has no Linkproof validator on that transition, do not add one: write that
in `catatan.txt` and skip this shot.

### `06-ringkasan.png`

Open the project page of the MOBL project: the **Linkproof** tab next to Summary, Board, List (production, no «Dev» badge on the tab).

Must be readable: «Campaign links in MOBL» · «Failing 4» · the MOBL-53 row with its five links

Shots 01–04 arrived on 18 Dec 2026 (butir `k-9f0f3d7b`, closed); 05–06 are butir `k-66754a52`. Without 05–06 by Mon 21 Dec 08:00 MYT the
DEV captures stay in the tahan and ringkasan scenes.

## After the captures arrive

Copy `01`–`04` to `video/assets/` as `j-no-image.png`, `j-robots-blocked.png`, `j-bad-utm.png`, `j-fix-confirm.png` (and `05`, `06` into
`docs/bukti/` as the new `sumber` of the `j-tahan.png` / `j-tahan-flag.png` / `j-ringkasan.png` crops in `video/potong.json`, listing any
profile photo in `wajah`), point the
matching scene `src` in `video/index.tmpl` at them (crop with `video/potong.json` if the panel needs it), then
`python3 -P -E ~/hackathon/pakej video bina ~/linkproof --semak-sahaja`, `node scripts/video-srt.mjs --write`, `bash video/render-jauh.sh`
(PELAN N8). Without them by Mon 21 Dec 08:00 MYT the harness shots stay: they are the real panel and the real engine.
