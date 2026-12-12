# NEXT — Linkproof

**Langkah seterusnya: J2 — production + dua app + tapak kedua** (PELAN baris J2, ≤ Jum 18 Dis): buang webtrigger `selftest` dev
dari manifest sebelum production (versi major), `forge deploy -e production` + install di `one-atlas-asus`, app penyenaraian kedua
(`forge register` dalam Developer Space sama, `scripts/forge-salinan.sh`), tiga butir wakil (pautan Sharing, pasang di
`sasateguh-dev` + masa H1, RT-P8 draf borang penyenaraian).

J1 ✅ (12 Dis 01:40 UTC, D45–D46):
- Dek `docs/deck.pdf` 10 slaid + `deck/JANA.json` (enjin pakej; semak.py LULUS, teks terkecil 34 px).
- Video rangka `video/demo.mp4` 102.5 s, 1080p, −16.5 LUFS, −3.3 dBTP, suara `vp` (`video/JANA.json` sha256 `60d7045c…`;
  fail tidak dikomit, jana semula: `bash video/render-jauh.sh`). Syot rangka dari pratonton → syot dalam Jira = J3 (`video/SHOTS.md`).
- `~/hackathon/entri/2026-codegeist-2026/hantar.json` dicipta (`entri.py hantar`, tiada sebelum ini; belum dijejak git
  `~/hackathon`) + item Linkproof `url[]` ×2, `video[]`, `dek[]`.
- Butir wakil YouTube Unlisted = **`k-bd6f96f7`** (Sel 15 Dis 20:00 MYT) → URL ke `youtube[]` + `docs/bukti/youtube.txt`.
- `semak_hantar` (`docs/bukti/j1/semak-hantar.txt`): item video + dek Linkproof LULUS (V2–V5, V11, D1–D4, D6), dua URL + meta LULUS.
  GAGAL baki: README tiada (J5), `youtube[]` kosong (`k-bd6f96f7`), `demo.url` (Cutoff), README Sunclaim (repo Sunclaim).
  AMARAN `video:sari_kata` (tiada `.srt`) dan produk pada 18.4 s (V7 ≤ 15 s) → J3.
- Laman `v0.1.1`: `/favicon.ico` (D46); `meta-awam` `/` dan `/demo/good/` LULUS.

Keadaan lain:
- **RT-P6 legasi:** status entri masih `minat` (belum `masuk`) → ulang dalam setiap potongan J sehingga berdaftar.
- Butir wakil terbuka: `k-fdf4ed9d` panel P0 (Ahd 13 Dis 12:00 MYT) · `k-76db7cd1` halaman projek (Isn 14 Dis 12:00 MYT) ·
  `k-bd6f96f7` YouTube (Sel 15 Dis 20:00 MYT) · `k-06dbbe15` Rovo (Jum 18 Dis 12:00 MYT).
- Webtrigger dev kekal sehingga J2 (D29). Undur Forge = `scripts/forge-undur.sh development` (→ `139c41d`); laman =
  `site/deploy/deploy.sh --rollback` (→ `v0.1.0`).
- Pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
