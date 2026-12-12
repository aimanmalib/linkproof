# Video shots (V9)

Skeleton (J1, 12 Dec 2026): every product shot comes from `video/tangkap.py` on the local preview (`scripts/pratonton`): the real
Custom UI panel and project page with a stand-in bridge; `seed=checked` runs the real engine against the live demo pages. Final
cut: replace each with an in-Jira capture from the build site (browser lane), same file name, then `pakej video bina` + render.

| File | Scene | Skeleton source | In-Jira capture (state) |
|---|---|---|---|
| `assets/p-kosong.png` | panel | preview, `seed=empty` | a task with no links, panel open under the title |
| `assets/p-senarai.png` | panel | preview, `seed=checked`, all collapsed | same task after **Load sample**: 5 links, lozenge «Fix before launch» |
| `assets/p-no-image.png` | gambar | `/demo/no-image` expanded | same, `/demo/no-image` expanded (Chat card) |
| `assets/p-robots-blocked.png` | robots | `/demo/robots-blocked` expanded | same, `/demo/robots-blocked` expanded |
| `assets/p-bad-utm.png` | utm | `/demo/bad-utm` expanded | same, `/demo/bad-utm` expanded |
| `assets/p-fix.png` | fix | **Create fix tasks** confirm list | same confirm list (4 sub-tasks) |
| `assets/ringkasan.png` | ringkasan | `/summary/`, 1280 px | project sidebar → **Linkproof** (Apps), all links |
| — | tahan | drawn in `index.tmpl` (J3): «In progress» → «Launched» stopped, with the message the real validator gives for the sample (`tests/video-filem.test.ts`) | the same task moved to the launch status with the validator added: Jira refuses with the Linkproof message (butir `k-d2ddc2ac`) |
| — | rovo | three questions as text | Rovo chat with agent «Linkproof», the three JUDGES questions (butir `k-06dbbe15`) |

Scenes without a shot (opening empty card, three mistakes, Forge modules, end card) are drawn in `index.tmpl`.
