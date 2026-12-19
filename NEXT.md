# NEXT — Linkproof

**Langkah seterusnya:** **JG13** (simulasi pintu awam atas salinan + nota dalaman keluar + isyarat) → JG9 → JG11b (bila
`~/hackathon/entri/2026-codegeist-2026/bukti/linkproof-rakaman/catatan.txt` wujud — butir `k-a0e8ea05` — atau Isn 21 Dis 18:00 MYT).
N8u bila `k-bd6f96f7` membawa URL baharu.
Deploy laman `v0.2.4` (bahagian MCP panduan juri, D78) tertangguh sehingga `df -h /` ≥ 20 GB kosong — atau bersama N8u.

JG11a ✅ (19 Dis, D80): `video/clips.json` → `video/CLIPS.md` (`node scripts/semak-rakaman.mjs --write`); folder rakaman disemak
`node scripts/semak-rakaman.mjs <folder>`; ujian 11/11, sabotaj 5/5 MERAH; butir wakil `k-a0e8ea05`.

JG3l ✅ (19 Dis, D79): `## Eligibility checkboxes` dalam SUBMISSION (Cutoff D120 = setiap repo) + item `teks[]` dalam `hantar.json`;
`helaian --cetak` ok; sabotaj 3/3 MERAH; `semak_hantar` GAGAL 0.

JG7l ✅ (19 Dis, D78): write-up MCP + peta lima kriteria di hujung About (1270/1500 patah); «Optional: MCP client» dalam JUDGES;
`tests/submission.test.ts` «JG7l» sabotaj 5/5 MERAH; `semak_hantar` GAGAL 0.

N11 ✅ (19 Dis, D77): perenggan «Isn't this a site checker?» dalam `docs/SUBMISSION.md` «What it does» + README EN (sama) + README BM;
`tests/pembeza.test.ts` (sabotaj 5/5 MERAH); legasi + gaya rc 0; tiada sumber primer pihak ketiga → kekal angka korpus.

J6b ✅ (19 Dis, D76): juri rumah pusingan 2 `docs/juri/banding-2.md` = 39/50 GAGAL (Rulebook 46, Struck 44, Claim Check 42, Ship Check 25);
Devpost menolak pengambil automatik (403), halaman dibaca melalui pengambil Exa. Tindakan = N11 + N8u/J8.

N10 ✅ (19 Dis, D75): «5 links on 1 work item» (blok jamak ICU dalam locales, `Intl.PluralRules`) + notis «Load sample» bertukar ke
«added and checked» bila semakan terakhir menjawab; sabotaj 4/4 MERAH, e2e pratonton 26/26; production 2.2.0 / development 4.4.0
Up-to-date (`docs/bukti/n10/forge.txt`). Undur = `scripts/forge-undur.sh production` (→ `c959132`).

N8 ✅ (18 Dis, D74): filem akhir 144.7 s (sha `5b124f52`, −16.5 LUFS, V3–V5 lulus); babak gagal / sahkan / halaman projek = tangkapan
production (`docs/bukti/n8/`), babak baharu MCP (`check_link` dari klien MCP, logo klien dipotong); butir muat naik `k-bd6f96f7` dikemas.

N8a ✅ (18 Dis, D72 + D73): filem 135.3 s (sha `74f538c5`, −16.5 LUFS), susunan §8.2; lima babak = tangkapan Jira sebenar dipotong
`video/potong.py`; babak tahan tanpa blok mesej bertindih kapsyen, avatar dikabur (`wajah`/`kabur`, ujian); babak ukur 10/19 + had jujur.

N9 ✅ (18 Dis, D71): bukti 13 Dis dijejak (avatar dikabur); About + 10 topik repo (`docs/bukti/n9/gh-meta.json`, repo PRIVATE); pautan video
kepala README EN + BM; `scripts/uji-bash32.sh` (`bash:3.2`, workflow `.github/workflows/bash32.yml` + `gerbang-ujian.sh`) membaiki
`approve[@]: unbound variable` dalam skrip Forge; `legasi semak` rc 0 (ciptaan didaftar 13 Dis); butir wakil MCP luar **`k-49166f27`**
(Ahd 20 Dis 12:00 MYT); SUBMISSION «Bonus prize» = tangga Marketplace → MCP + write-up MCP sandaran.

D70 ✅ (16 Dis): slaid terakhir dek = «What's next» (ganti «Who it is for»), dek 12 slaid sha `8287e78e…`, `semak_hantar` GAGAL 0;
langkah slaid = butir `docs/SUBMISSION.md` «## What's next» (ubah satu = ubah dua, ujian merah). J4s menyalin `docs/deck.pdf` terkini.

D69 ✅ (13 Dis): Sharing `k-104f2813` ditutup → `site/kit.config.json install` = pautan pasang app juri; laman `v0.2.3` hidup
(larian hidup 20/20, `meta-awam` rc 0; pautan tidak kelihatan awam sebelum suis); `tests/submission.test.ts` mengunci bentuk pautan. K1 ➖.

D68 ✅ (12 Dis): `LP_BUKTI` relatif diselesaikan dari akar repo (`site/lib/bukti-dir.ts`), jadi `LP_BUKTI=docs/bukti/<potongan>` dari `site/`
mendarat di `docs/bukti/` akar; larian hidup 20/20. M0 susulan ✅ (D67): gaya `docs/marketplace/` lulus; lalai tangkapan = folder bukti autopilot/tmp.

J6c ✅ (12 Dis, D66): laman `v0.2.2` hidup (huraian ≤ had, tiada regex lookbehind, `judges.json` J6a); korpus semula 19/10, paling
lambat 2.1 s → README/SUBMISSION/dek dikemas. Bukti `docs/bukti/j6c/`.

J7 🟡 (12 Dis, D64 + D65; ✅ hanya bila `legasi semak` rc 0, bersama J7b): `docs/SUBMISSION.md` (semua medan borang PRD §9; About dengan ayat korpus J6a); `tests/submission.test.ts`
mengunci had + pitch + ayat korpus + baris tapak JUDGES + App ID; ubah JUDGES baris 1 / korpus = kemas SUBMISSION (ujian merah).

J5 ✅ (12 Dis, D63): `README.md` + `README.ms.md` + fail komuniti; `cd ~/gilap && python3 -m gilap readme ~/linkproof` LULUS ⚠3; ubah angka korpus
= kemas ayat README (ujian `tests/readme.test.ts` merah bila basi).

J4 ✅ (12 Dis, D62): dek akhir 12 slaid `docs/deck.pdf` (sha semasa: `deck/JANA.json`, D70); `semak.py` LULUS, `gilap sumbang --gaya`
lulus, `tests/deck.test.ts` mengunci sha + kriteria + angka korpus. Ubah dek = `python3 -P -E ~/hackathon/pakej dek ~/linkproof` +
`semak.py` + vitest fail itu; angka korpus berubah (`korpus.mjs --write`) = jana dek semula (ujian merah).

J6a ✅ (12 Dis, D61): enjin atas 19 halaman awam rumah `*.sasateguh.com` → `docs/bukti/korpus/` + blok TEST-RESULTS «Real pages»
(`node scripts/korpus.mjs --run --write`; `tests/korpus-doc.test.ts` merah bila basi). 10/19 gagal ≥ 1 semakan halaman (larian D66: maks 2.1 s).
JUDGES langkah 6 memberi `https://linkproof.sasateguh.com/` (`site/data/judges.json` dikemas; masuk laman hidup pada deploy seterusnya).

J6 ✅ (12 Dis, D60): `docs/juri/banding-1.md` — Linkproof 35/50 GAGAL lawan Claim Check 42 (Launch Desk 32, BrandProof 25);
tiada hasil pra-hantar rumah lagi (entri `minat`).

J3 draf ✅ (12 Dis, D59): `video/demo.mp4` 106.2 s (sha `8d0aba45`, −16.5 LUFS, −3.3 dBTP), susunan V9 dengan babak peralihan
tertahan (mesej sebenar pengesah, `tests/video-filem.test.ts`), panel sebenar pada 14.0 s, `video/demo.srt` 48 baris; `semak_hantar`
video Linkproof 10/10 LULUS. Laman `v0.2.1` hidup (JUDGES R2b), larian hidup 20/20, `meta-awam` rc 0; bukti `docs/bukti/j3/`.
Butir YouTube `k-bd6f96f7` dikemas ke sha `8d0aba45`.

R2b ✅ (12 Dis, D58): production app juri + app penyenaraian = `c959132` versi 2.1.0 (minor; R1 `rovo:mcp` + R2 pengesah; tiada
skop baharu; `one-atlas-asus` production Up-to-date, `docs/bukti/r2b/forge.txt`). `docs/JUDGES.md` «Optional: hold the launch
transition» + `site/data/judges.json` (belum di laman hidup sehingga deploy laman seterusnya).

R2 ✅ (12 Dis, D57): `jira:workflowValidator` «Linkproof: no failing campaign links»; tangkapan peralihan tertahan = butir wakil `k-d2ddc2ac` (Rab 16 Dis).

R1 ✅ (12 Dis, D56): `rovo:mcp` + `check_link` + `skill.md`. `app.rovo` belum diterima skema `@forge/manifest` 13.10.0 → tambah
(nilai dalam D56) bila CLI menerimanya, SEBELUM sebarang deploy selepas 5 Jan 2027.

M0 ✅ (12 Dis, D55): `docs/marketplace/` lengkap untuk borang RT-P8 `k-55766e58` (`listing.json`, `logo.png`, `banner.png`,
`PRIVACY.md`, `SUPPORT.md`, `LISTING.md`); `tests/marketplace-listing.test.ts`. Gaya (D67) lulus atas
`LISTING.md`, `PRIVACY.md`, `SUPPORT.md`, `listing.json`.

W2h ✅ (12 Dis, D54): laman `v0.2.0` hidup; awam `/` + `/judges` = halaman menunggu, `/demo/*` + `/privacy` + `/support` 200;
pratonton bertoken 20/20 di asal hidup (`cd site && ~/ops/autopilot/bin/ujian-pelayar.sh npx playwright test -c
playwright.hidup.config.ts`); `meta-awam` rc 0; bukti `docs/bukti/w2h/`.
- `site/kit.config.json`: `install` ✅ (D69); `video` masih kosong → isi bila `k-bd6f96f7` (YouTube) ditutup,
  kemudian deploy laman (`v0.2.x`) + larian hidup yang sama; `slides` = J4s (selepas suis).

Butir wakil terbuka (bukan sekatan):
- J2: `k-104f2813` Sharing ✅ → `k-b5b88b2e` pasang `sasateguh-dev` + H1 + lima demo dua tapak (Rab 16 Dis) →
  isi `docs/TEST-RESULTS.md` · `k-55766e58` RT-P8 borang penyenaraian (Jum 18 Dis; perlukan `k-46c4e602` entri kembar).
- Lain: `k-fdf4ed9d` panel P0 (Ahd 13 Dis) · `k-76db7cd1` halaman projek (Isn 14 Dis) · `k-bd6f96f7` YouTube (Sel 15 Dis) ·
  `k-06dbbe15` Rovo (Jum 18 Dis) · `k-49166f27` MCP luar ✅ 18 Dis (bukti `docs/bukti/n8/catatan-mcp.txt`).

Keadaan lain:
- **RT-P6 legasi:** status entri `masuk`; ciptaan `hk-2026-codegeist-2026-linkproof` didaftar (status `dilepaskan`), `legasi semak` rc 0 (N9).
- `semak_hantar` baki: `youtube[]` (`k-bd6f96f7`); pautan video kepala README ✅ N9 (URL ditukar N8).
- Undur: J5 = revert komit J5 (D63); J4 = revert komit J4 (D62); J3 = revert komit J3 (D59); Forge dev `scripts/forge-undur.sh development` (→ tag `forge-development-sebelum`; R2 = buang modul D57); production `scripts/forge-undur.sh production` (→ `f7b9061`, D58); laman
  `site/deploy/deploy.sh --rollback` (→ v0.2.2).
- Pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
