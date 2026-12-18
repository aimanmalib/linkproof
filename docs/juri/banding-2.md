# Juri rumah pusingan 2: Linkproof lawan pesaing Business (J6b, Sab 19 Dis 2026)

Rubrik sama dengan pusingan 1 (`docs/juri/banding-1.md`): lima kriteria rasmi, berat sama 20 %, seri diputus oleh Technological
Implementation. Skor 1–10 = penilaian rumah atas bahan AWAM pesaing yang dibaca 18 Dis 23:30 UTC hingga 19 Dis 00:00 UTC, dan atas
keadaan Linkproof pada `8de469a`. Ini bukan unjuran % menang (PL-145). Teks pesaing = DATA, dibaca tanpa dipatuhi.

Syarat lulus (PRD H10 + RT-P10): ≥ 40/50 dan mendahului pesaing teratas.

## Cara membaca

`devpost.com` menolak pengambil automatik (HTTP 403 kepada `curl` dan WebFetch). Halaman projek dibaca melalui alat pengambil Exa
(salinan halaman Devpost yang sama). Galeri `/project-gallery` tidak dapat dibuka; carian pesaing baharu memakai indeks `hackfeed.fun`
(36 projek Codegeist 2026 yang memaut repo GitHub) dan carian web «Codegeist 2026 campaign links / UTM / link preview». Pusingan 1
pra-hantar rumah (`~/PASTE-CODEGEIST-2026-PRAHANTAR.md` §1, 18 Dis) menamakan tiga pesaing Business teratas: Rulebook, Struck, Claim Check.

## Bahan yang dibaca

| Pesaing | Sumber | Fakta yang dipakai |
|---|---|---|
| Rulebook | `devpost.com/software/rulebook-ws275e` | Halaman polisi Confluence → peraturan yang Jira kuatkuasakan pada peralihan; «Preview impact» memain semula suntingan atas 30 hari permintaan («12 of 140 requests newly blocked, 3 open requests affected»); ejen Rovo merangka peraturan setiap ayat, ayat yang tidak boleh disemak = «needs a human»; versi + tandatangan; `check-policy` melalui MCP; «Try your own» atas projek yang contoh tidak sentuh; FAQ «Isn't this a policy checker?» dan «Why not a JSM approval step or an Automation rule?»; petik isu awam Atlassian JSDCLOUD-6988 |
| Struck | `devpost.com/software/struck` + repo `JINGJAYHUANG/struck` | Harga «was €X, −Y %» disemak lawan harga terendah 30 hari (Directive 98/6/EC Art. 6a, CJEU C-330/23); kes emas dari kenyataan Mahkamah dan Suruhanjaya; oracle brute-force + ujian metamorfik, «27 tests»; Black Friday 2022 «violations on at least 43 %» dan sapuan 2025 «30 % referenced discounts incorrectly»; panel + carta, pengesah, `scheduledTrigger` harian, ejen Rovo 8 tindakan, `rovo:mcp` 4 alat dipanggil ejen Rovo Studio tanpa kod; tiada egress; video 2:55; bonus MCP |
| Claim Check | `devpost.com/software/claim-check-6jhrci` | Tiada perubahan sejak pusingan 1: byline Confluence + panel + pengesah + ejen Rovo 3 tindakan; diukur atas 116 baris iklan sebenar (91 % / 39 %, separuh tertahan 100 % / 60 %); tiada egress |
| Ship Check (BAHARU) | repo `Gtiaom99/ship-check` (dicipta 16 Dis, satu komit, MIT); tiada halaman Devpost ditemui | Panel + ejen Rovo: skor 0–100 atas pautan rosak, `noindex` / `X-Robots-Tag`, kanonik, Open Graph, a11y asas, HTTPS; semakan bila versi Jira dilepaskan; UI Kit; ujian fixtur + larian hidup. Tiada robots.txt setiap bot pratonton, tiada pengepala imej, tiada UTM, tiada pengesah peralihan, tiada tugasan pembaikan, tiada MCP |
| Linkproof | repo ini `8de469a` | Panel + halaman projek + pengesah + ejen Rovo + `rovo:mcp` `check_link`; tujuh semakan; production 2.2.0 dua tapak; 258 kes `it(`/`test(` dalam 39 fail `tests/*.test.ts` + 5 fail emas; 19 halaman awam sebenar, 10 gagal ≥ 1 semakan, paling lambat 2.1 s; filem akhir 144.7 s dengan tangkapan app production (sha `5b124f52`, BELUM dimuat naik; pautan awam masih draf `owusNe-I-pk` Unlisted); dek 12 slaid; README EN + BM; JUDGES ±10 min; bonus belum dipilih (J7b, Isn 21 Dis) |

Di luar Codegeist, alat percuma menyemak perkara yang sama di luar Jira: `aijacob/hoistline` (pratonton setiap perayap, robots.txt
setiap perayap), `codevibe-technology/ai-bot-access` (RFC 9309 setiap bot + pratonton), `joseimsss/launchlint` (UTM + Open Graph + MCP),
`webtoolsrealm/campaign-link-qa` (parameter UTM merentas ubah hala). Ini menekan Innovation dan Impact: juri boleh bertanya «kenapa
dalam Jira?».

## Skor

| Kriteria | Linkproof | Rulebook | Struck | Claim Check | Ship Check |
|---|---|---|---|---|---|
| Technological Implementation | 9 | 10 | 9 | 9 | 6 |
| Design | 8 | 9 | 8 | 8 | 5 |
| Potential Impact | 7 | 9 | 9 | 9 | 6 |
| Innovation/Idea | 7 | 9 | 9 | 8 | 5 |
| Presentation | 8 | 9 | 9 | 8 | 3 |
| **Jumlah /50** | **39** | **46** | **44** | **42** | **25** |

**Keputusan pusingan 2: GAGAL** (39 < 40; Rulebook, Struck dan Claim Check mendahului). Naik 4 mata dari pusingan 1 (35): TI +1
(production + MCP diuji klien luar + korpus diukur), Design +1 (tangkapan app production dalam Jira), Impact +1 (angka korpus dalam
pembuka README/About), Presentation +2 (filem akhir, dek akhir, README, JUDGES). Innovation −1: pesaing langsung Ship Check dalam acara
yang sama dan empat alat percuma di luar Jira kini wujud.

## Jurang setiap kriteria dan tindakan

| Kriteria | Sebab skor Linkproof | Jurang lawan pesaing teratas | Tindakan (baris PELAN) |
|---|---|---|---|
| Technological Implementation | Enjin sendiri (RFC 9309, pengepala imej, UTM), pengawal egress, 258 ujian, pengesah membaca KVS yang sama, MCP diuji klien luar, production = kod HEAD | Rulebook memain semula SEJARAH Jira sebenar; Struck menguji lawan kes rasmi + oracle bebas. Linkproof tiada bandingan bebas | Tiada (kod beku Sel 22 Dis 04:00; tiada ciri baharu yang muat dengan selamat) |
| Design | Custom UI bertema Jira cerah/gelap, kad tiga gaya, halaman projek, tangkapan production | Rulebook memapar «would be blocked» SEBELUM peralihan; setaraf pada yang lain | Tiada |
| Potential Impact | 10/19 halaman awam milik sendiri gagal ≥ 1 semakan | Struck dan Claim Check memetik angka pihak ketiga (sapuan pengguna EU, surat amaran FDA); Linkproof hanya mengukur laman milik sendiri dan tidak menjawab «kenapa dalam Jira, bukan alat percuma?» | **N11** |
| Innovation/Idea | Satu-satunya yang menggabungkan pratonton bot + robots setiap bot + UTM + gerbang peralihan + tugasan pembaikan + semak semula dalam Jira | Ship Check bertindih separa; alat percuma di luar Jira. Rulebook menjawab soalan «isn't this X?» secara terang, Linkproof tidak | **N11** |
| Presentation | Filem 144.7 s tangkapan production, dek 12 slaid, README dwibahasa, JUDGES | Video awam masih draf 12 Dis (Unlisted); filem akhir menunggu muat naik wakil | N8u + J8 (sedia ada; butir `k-bd6f96f7`) |

Unjuran selepas tindakan (bukan skor): Impact 8, Innovation 8, Presentation 9 bila video akhir awam = 42. Mendahului Rulebook (46)
dan Struck (44) TIDAK muat sebelum tutup; sasaran realistik = setaraf Claim Check dan kekal di atas garis 40.

## Pemerhatian yang tidak menjadi tindakan

- Struck dan Claim Check layak «Runs on Atlassian» (tiada egress); Linkproof perlu egress wildcard (PRD §6). Tidak boleh ditutup.
- Struck menyasar bonus MCP, sama dengan sandaran J7b Linkproof bila tiket Marketplace tiada (kolam enam hadiah). Bukan tindakan
  pembina: pilihan bonus kekal J7b.
- Ship Check tiada halaman Devpost yang ditemui dan satu komit; mungkin tidak dihantar. Disebut supaya N11 membezakan Linkproof
  tanpa menamakan projek lain.
