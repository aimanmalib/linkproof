# NEXT — Linkproof

**Langkah seterusnya: J1 — rangka pakej juri** (PELAN baris J1, ≤ Sel 15 Dis 23:59 MYT): item Linkproof dalam `hantar.json`
(cipta melalui `entri.py hantar` jika tiada; tambah sahaja, `os.replace`), video rangka + dek rangka melalui `~/hackathon/pakej`,
butir wakil YouTube Unlisted, `semak_hantar` dipetik, RT-P6 legasi bila status `masuk`. `df -h /` sebelum video.

L8h ✅ (12 Dis 00:43 UTC): versi dev 4 Success + Up-to-date, lint 0 ralat (`docs/bukti/l8h/`, D44). Butir wakil Rovo = `k-06dbbe15`
(Jum 18 Dis 12:00 MYT, transkrip → `docs/bukti/rovo/transkrip.md`).

## Laporan gerbang G (12 Dis 00:30 UTC)
- **Boleh diklik di `one-atlas-asus` (app dev versi 4):** panel work item (semak pautan, Load sample, Create fix tasks, Re-check),
  halaman projek «Linkproof» dalam sidebar, ejen Rovo «Linkproof» (dua tindakan baca-sahaja). Skop `read:jira-work` +
  `write:jira-work` diterima melalui `forge install --upgrade`.
- **Terbukti oleh agen:** `forge install list` = 4 Up-to-date; `forge lint` 0 ralat; webtrigger `selftest` → HTTP 200 (5.3 s), lima
  baris `linkproof.selftest` dalam `forge logs`, `node scripts/banding-selftest.mjs` = 5/5 sama dengan fail emas / jadual JUDGES;
  e2e pratonton panel + ringkasan 26/26 (WebKit iPhone 13 + Chromium). Bukti `docs/bukti/g/`.
- **Jurang (butir wakil, bukan sekatan):** baris resolver dari pelayar — panel P0 `k-fdf4ed9d` (Ahd 13 Dis 12:00 MYT), halaman
  projek `k-76db7cd1` (Isn 14 Dis 12:00 MYT), Rovo `k-06dbbe15` (Jum 18 Dis 12:00 MYT). JUDGES langkah 1–6 dari pelayar = sebahagian butir itu.
- **Tiada potongan:** L7 + L8 kekal dalam teras (D43).
- **RT-P6 legasi:** status entri masih `minat` (belum `masuk`), `hantar.json` belum wujud → ulang dalam J1.
- Webtrigger dev kekal sehingga J2 (dibuang sebelum production, D29). Undur = `scripts/forge-undur.sh development` (→ `139c41d`).

Keadaan lain:
- Laman hidup `v0.1.0` (D23); pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
- Peraturan masa (blok ⭐ PELAN): ≥ Sel 15 Dis 12:00 MYT dan J1 belum ✅ → J1 dahulu.
