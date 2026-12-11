# NEXT — Linkproof

**Langkah seterusnya: L2h — deploy laman** (PELAN baris L2h): `df -h /`; `dig +short @1.1.1.1 linkproof.sasateguh.com` berisi;
cipta `site/deploy/preview.token` (0600, `openssl rand -hex 24`, diabaikan git); `cd site && bash deploy/deploy.sh v0.1.0`;
`~/bin/meta-awam https://linkproof.sasateguh.com/` rc 0; `curl -sSI https://linkproof.sasateguh.com/demo/noindex` membawa
`X-Robots-Tag` (dibuang CDN = rekod D + meta sahaja); lima URL `/demo/<id>` 200 (tanpa garis miring akhir, D19); `rupa banding`;
jadual semakan selepas suis (`--selepas 'test $(date +%s) -ge 1797883500'`).

Keadaan:
- L2 siap: `/` = halaman menunggu sebelum `site.publicAt` (Selasa 22 Dis 04:00 MYT), laman penuh di belakang `?preview=<token>`,
  `/demo/` terbuka. Keputusan D18–D22; taklimat rupa `docs/REKA.md`.
- `deploy/site.env` `ALIVE_PATHS` kini lima halaman demo (bukan `/try`/`/stage`: sebelum pelancaran ia halaman menunggu).
- L1 siap; panel Forge = token tema Jira (D17). Fakta P0 mengikat L3/L4: D11 (`http://` ditolak), D12 (ubah hala manual), D13 (satu
  URL setiap panggilan), D16 (undur kebenaran = versi major).
- L3 wajib: `config/checks.json` memuat token `site/data/demo-pages.json` `previewBots` + ujian silang (D22).
- Butir wakil terbuka: tangkapan panel P0 `k-fdf4ed9d` (sasaran Ahd 13 Dis 12:00 MYT). Ia BUKAN sekatan.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
