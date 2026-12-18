# Video shots (final cut, N8a)

The film follows the storyboard in the pre-submission review (120 to 170 s; this cut is 135.3 s, `video/filem.json`). Every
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
| gambar | 28.0–35.0 | `/demo/no-image` expanded: no preview image | `p-no-image.png` | harness; **wanted: shot 1** |
| robots | 35.0–47.8 | `/demo/robots-blocked` expanded: robots.txt blocks 7 preview bots | `p-robots-blocked.png` | harness; **wanted: shot 2** |
| utm | 47.8–55.4 | `/demo/bad-utm` expanded: `utm_sorce` | `p-bad-utm.png` | harness; **wanted: shot 3** |
| fix | 55.4–66.0 | **Create fix tasks** confirm list, then «Created DESIGN-8, DESIGN-9, DESIGN-10, DESIGN-11.» | `p-fix.png` → `j-fix.png` | harness → `h1/one-atlas-asus-fix-1-dicipta.png`; **wanted: shot 4** for the confirm list |
| tahan | 66.0–76.0 | The move to Launch refused; Jira's «Transition failed» flag with the validator message | `j-tahan.png`, `j-tahan-flag.png` | `r2/wakil-validator.png` (butir `k-d2ddc2ac`) |
| rovo | 76.0–86.0 | The Linkproof agent in Rovo answering «is this link ready to share?» | `j-rovo.png` | `rovo/soalan-1.png` (butir `k-06dbbe15`) |
| ringkasan | 86.0–95.0 | Project page: campaign links in the project, Failing 4 | `j-ringkasan.png` | `rovo/soalan-1.png` |
| ukur | 95.0–103.0 | 10 of 19 live public pages of our own failed a check | type | `docs/TEST-RESULTS.md` «Real pages» |
| forge | 103.0–115.0 | Forge modules and guards | type | `manifest.yml` |
| had | 115.0–128.4 | Limits, and how to try it | type | README «Limits», `docs/JUDGES.md` |
| tutup | 128.4–135.3 | Name, line, address | type | — |

The MCP client calling `check_link` (storyboard step 6) has no capture yet: butir `k-49166f27` (MCP Inspector against the production
app) brings one; until then the film names `rovo:mcp` in the Forge scene only.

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

## After the captures arrive

Copy `01`–`04` to `video/assets/` as `j-no-image.png`, `j-robots-blocked.png`, `j-bad-utm.png`, `j-fix-confirm.png`, point the
matching scene `src` in `video/index.tmpl` at them (crop with `video/potong.json` if the panel needs it), then
`python3 -P -E ~/hackathon/pakej video bina ~/linkproof --semak-sahaja`, `node scripts/video-srt.mjs --write`, `bash video/render-jauh.sh`
(PELAN N8). Without them by Mon 21 Dec 08:00 MYT the harness shots stay: they are the real panel and the real engine.
