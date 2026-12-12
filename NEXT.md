# NEXT — Linkproof

**Langkah seterusnya: W2h — deploy laman penuh (pratonton)** (PELAN baris W2h): `df -h /` → `cd site && bash deploy/deploy.sh v0.2.0`;
`/` awam MASIH halaman menunggu (sebelum `site.publicAt`), `/demo/*` + `/privacy` + `/support` kekal 200; pratonton bertoken
(`site/deploy/preview.token`) dirender WebKit iPhone 13 + 320 px tanpa limpahan melalui `~/ops/autopilot/bin/ujian-pelayar.sh`;
penyemak `#check` menjawab lima halaman demo di asal hidup; `meta-awam` rc 0; tangkapan `docs/bukti/w2h/`. Kemudian M0.

W2 ✅ (12 Dis, D51–D52):
- Halaman utama Linkproof + penyemak interaktif (enjin yang sama, bundel `site/lib/engine/`; ubah `engine/`/`locales/`/
  `config/checks.json` → `node scripts/enjin-laman.mjs`) + `/judges` (ubah `docs/JUDGES.md` → `node scripts/judges-laman.mjs`).
- `site/kit.config.json`: `video` (YouTube → terbenam) dan `install` (pautan pasang) masih kosong → bahagian itu tidak dipapar.
  Isi bila `k-bd6f96f7` (YouTube) dan `k-104f2813` (pautan Sharing) ditutup; `slides` selepas J4 (`deck.pdf`).
- e2e Depot 30/30, bukti `docs/bukti/w2/`.
- Pembaikan penyemak (D53): jadual `/judges` kini terbaca di iPhone 13 + 320 px; ujian `floor: /judges table keeps words whole`.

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
  `site/deploy/deploy.sh --rollback` (→ v0.1.2).
- Pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
