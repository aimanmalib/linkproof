# NEXT — Linkproof

**Langkah seterusnya: L6 — contoh satu klik + «try your own URL» + `docs/JUDGES.md`** (PELAN baris L6). «Load sample» mengisi
lima pautan `selftest.urls`/demo pada work item (resolver baharu dalam `src/core/`, dipapar dalam panel L5); «Remove sample» = SATU
pengesahan + ringkasan apa dibuang (URL, hasil, sub-tugas contoh); medan «try your own URL»; `docs/JUDGES.md` dengan jadual
«numbers you should see» DIJANA dari fail emas `tests/golden/` (satu sumber). e2e pratonton: Load → lima hasil → Remove.
UI = baca skil reka dahulu; panel = token Jira (D17), bukan token laman.

Keadaan:
- L5 siap (D30–D34): panel React `static/panel/src/` atas resolver L4; kad pratonton dari `Report.preview`; pratonton tempatan
  `npm run pratonton` (pengendali sebenar, D33); e2e `npm run e2e:panel` (dalam `scripts/gerbang-ujian.sh`); tangkapan
  `docs/bukti/l5/` via `scripts/tangkap-panel.py`.
- Versi major menunggu G: skop `read:jira-work` + `write:jira-work` + webtrigger `selftest` (L4) + `external.images: '*'` (L5) →
  `forge deploy -e development` + `forge install --upgrade` di `one-atlas-asus`, kemudian `curl` URL `forge webtrigger` → lima
  baris `linkproof.selftest`. `forge lint` sebenar di G.
- L3: tujuh semakan, fail emas `tests/golden/<id>.json`, `docs/CHECKS.md` dijana (`node scripts/checks-doc.mjs --write` selepas
  ubah config/locales).
- Laman hidup `v0.1.0` (D23); pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Butir wakil terbuka: tangkapan panel P0 `k-fdf4ed9d` (sasaran Ahd 13 Dis 12:00 MYT). Ia BUKAN sekatan. Panel kini UI L5 (bukan
  «hello»), tetapi hanya selepas versi major G dideploy.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
