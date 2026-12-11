# NEXT — Linkproof

**Langkah seterusnya: L3 — enjin semakan** (PELAN baris L3): `engine/` TS tulen, pengambil disuntik; satu modul setiap semakan
(status + rantai ≤ 5, og:title/description, og:image + dimensi dari pengepala imej, twitter:card, noindex meta/`X-Robots-Tag`,
robots.txt RFC 9309 untuk ejen bot pratonton, UTM); pengawal keselamatan (hanya `http(s)`, tolak IP literal + hos dalaman, 10 s,
badan ≤ 2 MB); semua ambang dari `config/checks.json`; fail emas lima halaman demo; ≥ 40 ujian unit; `docs/CHECKS.md` dijana.

Keadaan:
- L2h siap: `https://linkproof.sasateguh.com` hidup pada `v0.1.0` (D23). `/` = halaman menunggu hingga `site.publicAt`
  (Selasa 22 Dis 04:00 MYT); lima `/demo/<id>` terbuka; `X-Robots-Tag` sampai melalui Cloudflare.
- Pemantau demo: cron `LINKPROOF-PANTAU` sejam (`site/deploy/pantau.sh`). Semakan selepas suis = kerja barisan **#7297**.
- L3 wajib: `config/checks.json` memuat token `site/data/demo-pages.json` `previewBots` + ujian silang (D22).
- Fakta P0 mengikat L3/L4: D11 (`http://` ditolak proksi Forge), D12 (ubah hala manual), D13 (satu URL setiap panggilan),
  D16 (undur kebenaran = versi major).
- Butir wakil terbuka: tangkapan panel P0 `k-fdf4ed9d` (sasaran Ahd 13 Dis 12:00 MYT). Ia BUKAN sekatan.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
