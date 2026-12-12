# NEXT — Linkproof

**Langkah seterusnya:** tiada regangan lagi sebelum beku keluasan (Kha 17 Dis 08:00 MYT). Potongan agen seterusnya ikut jadual
PELAN: **R2b** (bahagian pengesah dalam `docs/JUDGES.md` + `judges-laman`) hanya selepas production juri J2 membawa modul; jika
belum, **J3** video (draf ≤ Sab 19 Dis; susunan V9 kini boleh menunjukkan peralihan tertahan).

R2 ✅ (12 Dis, D57): `jira:workflowValidator` «Linkproof: no failing campaign links» (fungsi `validator-fn`, KVS yang sama dengan
panel; tahan bila pautan semasa `fail`; `validator.onError` = `allow`). Dev 4.3.0 (minor) Up-to-date (`docs/bukti/r2/`); tangkapan peralihan tertahan = butir wakil `k-d2ddc2ac` (Rab 16 Dis). Admin menambahnya pada
peralihan «Launched» di workflow company-managed atau team-managed.

R1 ✅ (12 Dis, D56): `rovo:mcp` + `check_link` + `skill.md`. `app.rovo` belum diterima skema `@forge/manifest` 13.10.0 → tambah
(nilai dalam D56) bila CLI menerimanya, SEBELUM sebarang deploy selepas 5 Jan 2027.

M0 ✅ (12 Dis, D55): `docs/marketplace/` lengkap untuk borang RT-P8 `k-55766e58` (`listing.json`, `logo.png`, `banner.png`,
`PRIVACY.md`, `SUPPORT.md`, `LISTING.md`); `tests/marketplace-listing.test.ts`. Baki hos: `gilap sumbang --gaya` atas
`LISTING.md`, `PRIVACY.md`, `SUPPORT.md`, `listing.json` (susulan).

W2h ✅ (12 Dis, D54): laman `v0.2.0` hidup; awam `/` + `/judges` = halaman menunggu, `/demo/*` + `/privacy` + `/support` 200;
pratonton bertoken 20/20 di asal hidup (`cd site && ~/ops/autopilot/bin/ujian-pelayar.sh npx playwright test -c
playwright.hidup.config.ts`); `meta-awam` rc 0; bukti `docs/bukti/w2h/`.
- `site/kit.config.json`: `video` + `install` masih kosong → isi bila `k-bd6f96f7` (YouTube) dan `k-104f2813` (Sharing) ditutup,
  kemudian deploy laman (`v0.2.x`) + larian hidup yang sama; `slides` selepas J4 (`deck.pdf`).

Butir wakil terbuka (bukan sekatan):
- J2: `k-104f2813` pautan Sharing (Isn 14 Dis) → `k-b5b88b2e` pasang `sasateguh-dev` + H1 + lima demo dua tapak (Rab 16 Dis) →
  isi `docs/TEST-RESULTS.md` · `k-55766e58` RT-P8 borang penyenaraian (Jum 18 Dis; perlukan `k-46c4e602` entri kembar).
- Lain: `k-fdf4ed9d` panel P0 (Ahd 13 Dis) · `k-76db7cd1` halaman projek (Isn 14 Dis) · `k-bd6f96f7` YouTube (Sel 15 Dis) ·
  `k-06dbbe15` Rovo (Jum 18 Dis).

Keadaan lain:
- **RT-P6 legasi:** status entri masih `minat` (belum `masuk`) → ulang dalam setiap potongan J; `legasi semak` teks awam
  menunggu ciptaan `hk-2026-codegeist-2026-linkproof` didaftar.
- `semak_hantar` J1 baki: README (J5), `youtube[]` (`k-bd6f96f7`), `.srt` + produk ≤ 15 s (J3).
- Undur: Forge dev `scripts/forge-undur.sh development` (→ tag `forge-development-sebelum`; R2 = buang modul D57); production = uninstall (D49); laman
  `site/deploy/deploy.sh --rollback` (→ v0.1.3).
- Pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
