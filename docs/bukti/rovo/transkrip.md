# Rovo — ejen Linkproof (transkrip)

Diambil 2026-12-13 ~15:45 UTC di one-atlas-asus.atlassian.net, ejen «Linkproof (Jira)» persekitaran **DEVELOPMENT**
(`…/f5c18f68-0fce-4ca0-96f4-237d6281e044/static/linkproof-agent`; disahkan melalui GraphQL `extensionsByType(rovo:agent)` — ikon ungu;
ikon kuning = PRODUCTION b6c62e6f). Sampel dimuat pada DESIGN-2 (Load sample + Check, 5 pautan, 4 gagal; sub-tugas DESIGN-8…11 sudah wujud).
Setiap soalan dihantar dengan klik «conversation starter» ejen (teks sama dengan JUDGES.md «Optional: Rovo»); sembang baharu bagi setiap soalan.
Ejen hanya membaca — tiada perubahan pada work item. Teks di bawah disalin dari panel (innerText), tanpa suntingan.

Tangkapan: `soalan-1.png` (S1), `soalan-2.png` (S2), `soalan-3.png` (S3), semuanya 1920x1080.

## Soalan 1 — halaman projek DESIGN (Linkproof Dev)

> Nota: starter memaparkan URL sebagai kad pautan pintar, jadi teks soalan dipaparkan dengan tajuk halaman («Winter Flight…») dan bukan URL
> https://linkproof.sasateguh.com/demo/robots-blocked.

```
Sent by user

Is 
Winter Flight: kites built for the monsoon wind ready to share?

Referencing
https://one-atlas-asus.atlassian.net/jira/core/projects/DESIGN/apps/bb68df2b-974f-4c15-90fd-6b73471858ca/f5c18f68-0fce-4ca0-96f4-237d6281e044
, (opens new window)
Sent by Rovo

The link 
Winter Flight: kites built for the monsoon wind is not ready to share as it failed 2 checks.

robots.txt and preview bots: robots.txt blocks 7 preview bot(s) from this page.

Fix: Remove or narrow "Disallow: /demo/robots-blocked" for those bots.

UTM tags: utm_source is missing.

Fix: Add utm_source to the link.

The link passed 5 other checks.

```

## Soalan 2 — pada DESIGN-2 (work item sampel)

```
Sent by user

Which campaign links on this work item still fail, and why?

Referencing
DESIGN-2: Create prototype for new design for x game
Concepting
Sent by Rovo

On work item DESIGN-2, 4 out of 5 links are failing and need to be fixed before launch.

The following links need attention:

Winter Flight: kites built for the monsoon wind

Reason: No og:image; the card will show no picture.

Fix: Add an og:image meta tag to the page's <head>.

Winter Flight: kites built for the monsoon wind

Reason: The page has <meta name="robots"> with noindex.

Fix: Remove noindex from the robots meta tag to allow search engines to index the page.

Winter Flight: kites built for the monsoon wind

Reason: robots.txt blocks 7 preview bot(s) from this page.

Fix: Update the robots.txt file to allow preview bots (like those from Slack, LinkedIn, or Twitter) to access the URL.

Winter Flight: kites built for the monsoon wind

Reason: "utm_sorce" looks like a typo of utm_source.

Fix: Correct the parameter name to utm_source.

There is 1 passing link. These results were last checked between 15:36:33 and 15:36:35 UTC on 2026-12-13. If you have made changes, you can ask me to check a specific link again.

```

## Soalan 3 — halaman projek DESIGN (Linkproof Dev)

```
Sent by user

Which work items in this project are not ready to launch?

Referencing
https://one-atlas-asus.atlassian.net/jira/core/projects/DESIGN/apps/bb68df2b-974f-4c15-90fd-6b73471858ca/f5c18f68-0fce-4ca0-96f4-237d6281e044
, (opens new window)
Sent by Rovo

In the DESIGN project, there is 1 work item that is not ready to launch.

DESIGN-2: Create prototype for new design for x game

This work item has 4 failing links:

Winter Flight: kites built for the monsoon wind

Reason: No og:image; the card will show no picture.

Fix: Add an <meta property="og:image" content="..."> tag to the page's <head>.

Winter Flight: kites built for the monsoon wind

Reason: The page has <meta name="robots"> with noindex.

Fix: Remove noindex from the robots meta tag so search engines and social previews can see the page.

Winter Flight: kites built for the monsoon wind

Reason: robots.txt blocks 7 preview bot(s) from this page.

Fix: Update the robots.txt file on the server to allow preview bots (like Twitterbot or facebookexternalhit) to access this path.

Winter Flight: kites built for the monsoon wind

Reason: "utm_sorce" looks like a typo of utm_source.

Fix: Correct the parameter name to utm_source.

There is 1 passing link in this work item. These results were last checked on 13 December 2026, 15:36 UTC. If you have updated the pages, you can ask me to check a specific link again.

```

## Banding dengan JUDGES.md «Optional: Rovo»

| # | Jangkaan JUDGES | Hasil | |
|---|---|---|---|
| 1 | **Fail**: robots.txt menyekat bot pratonton + pembetulan; semakan lain sebagai kiraan | Fail, robots.txt 7 bot + pembetulan; «passed 5 other checks» — TETAPI juga **UTM tags: utm_source is missing** sebagai kegagalan kedua | ≈ (lihat D1) |
| 2 | Namakan pautan gagal dengan sebab sama dengan panel **+ bilangan sub-tugas pembetulan yang sudah dicipta** | 4/5 gagal, sebab sama dengan panel; **tiada sebutan sub-tugas** (DESIGN-8…11 wujud) | ✗ separa (D2) |
| 3 | Senarai work item yang perlu perhatian: sampel, Fix before launch | DESIGN-2, 4 pautan gagal + sebab | ✓ |

### Dapatan untuk pembina
- **D1** — S1: URL tanpa parameter UTM dinilai «UTM tags: utm_source is missing» = gagal. Sama ada JUDGES perlu menyebutnya, atau semakan UTM untuk soalan «ready to share?» atas URL tanpa UTM patut Warning/Not applicable.
- **D2** — S2: jawapan `campaign-status` tidak melaporkan bilangan sub-tugas pembetulan (JUDGES menjanjikannya).
- **D3** — Semua pautan demo dinamakan dengan tajuk halaman yang SAMA («Winter Flight: kites built for the monsoon wind»), jadi juri tidak dapat membezakan pautan dalam S2/S3. Ejen patut memetik laluan URL (`/demo/no-image` …) atau halaman demo patut bertajuk berbeza.
