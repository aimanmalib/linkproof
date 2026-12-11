# NEXT — Linkproof

**Langkah seterusnya: L5 — panel work item** (PELAN baris L5): Custom UI atas panggilan resolver L4 (`load`, `addLink`,
`removeLink`, `saveSettings`, `importFromField`, `checkLink` satu URL setiap panggilan, `previewFixTasks` → dialog sahkan →
`createFixTasks { confirm: true }`); lozenge dari `status.appearance` + `status.label` (D28); ralat = kunci `error.<kod>`
(`reason` tambahan untuk `link-invalid`); kad pratonton tiga gaya generik; tema Jira (D17) + tangkapan cerah/gelap; EN/BM.
Baca skil reka + `docs/REKA.md` dahulu (UI).

Keadaan:
- L4 siap (D27–D29): `src/core/` (teras tulen, port disuntik) + `src/forge/` (fetch `redirect: "manual"`, Jira `asUser`).
  137 ujian lulus akar; sabotaj 14 perubahan MERAH (`docs/bukti/l4/sabotaj.txt`).
- Versi major menunggu G: skop `read:jira-work` + `write:jira-work` + webtrigger `selftest` → `forge deploy -e development` +
  `forge install --upgrade` di `one-atlas-asus`, kemudian `curl` URL `forge webtrigger` → lima baris `linkproof.selftest`.
  `forge lint` sebenar di G (sesi cloud tiada log masuk; `semak-manifest` ok).
- L3: tujuh semakan, fail emas `tests/golden/<id>.json`, `docs/CHECKS.md` dijana (`node scripts/checks-doc.mjs --write` selepas
  ubah config/locales).
- Laman hidup `v0.1.0` (D23); pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Butir wakil terbuka: tangkapan panel P0 `k-fdf4ed9d` (sasaran Ahd 13 Dis 12:00 MYT). Ia BUKAN sekatan.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
