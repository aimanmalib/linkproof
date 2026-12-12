# NEXT — Linkproof

**Langkah seterusnya: M0 — bahan penyenaraian Marketplace** (PELAN baris M0): `docs/marketplace/` = `listing.json` (nama,
tagline, ringkasan, tiga sorotan, kategori, pautan `/support` + `/privacy` laman), logo + sepanduk (aset sendiri, tiada cap dagang
pihak ketiga), `PRIVACY.md`, `SUPPORT.md`; teks Inggeris lulus `gilap sumbang --gaya`; ujian ringkas skema `listing.json`.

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
- Undur: Forge dev `scripts/forge-undur.sh development` (→ `b2cf2ad`); production = uninstall (D49); laman
  `site/deploy/deploy.sh --rollback` (→ v0.1.3).
- Pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
