# NEXT — Linkproof

**Langkah seterusnya: L8 — ejen Rovo «Linkproof»** (PELAN baris L8): `rovo:agent` + tindakan `check-link`, `campaign-status`,
baca-sahaja, tiada Forge LLM dipanggil oleh app; soalan skrip (3) dalam `docs/JUDGES.md` bahagian pilihan; ujian pengendali
tindakan (input → jawapan berstruktur). `campaign-status` boleh membaca indeks `idx:` L7 (D39). Potong jika G belum ✅ pada
Selasa 15 Dis 20:00 MYT (PRD §6).

Keadaan:
- L7 siap (D39–D40): halaman projek `jira:projectPage` (`static/summary/`, fungsi `summary-resolver`), indeks KVS `idx:<issueId>`,
  pratonton `/summary/`, e2e `tests/e2e/summary.spec.ts`, tangkapan `docs/bukti/l7/`. Tiada skop baharu. Di G: selepas
  `forge deploy` + `install --upgrade`, rekod butir wakil «buka Linkproof dalam sidebar projek di `one-atlas-asus`, tangkap skrin»
  (resolver halaman dari pelayar = butir wakil, bukan syarat ✅).
- L6 siap (D35–D37): «Load sample» / «Remove sample» (satu pengesahan, sub-tugas contoh dipadam dalam Jira) + «Try your own URL»;
  `docs/JUDGES.md` dengan blok angka dijana (`node scripts/judges-doc.mjs --write` selepas fail emas / `sample` / locales berubah).
  Tangkapan `docs/bukti/l6/` via `scripts/tangkap-sampel.mjs`.
- L5: panel React (D30–D34); pratonton `npm run pratonton` (benih `demo`/`checked` kini = «Load sample»); e2e `npm run e2e:panel`.
- Versi major menunggu G: skop `read:jira-work` + `write:jira-work` + webtrigger `selftest` (L4) + `external.images: '*'` (L5) →
  `forge deploy -e development` + `forge install --upgrade` di `one-atlas-asus`, kemudian `curl` URL `forge webtrigger` → lima
  baris `linkproof.selftest` (kini dari `config/checks.json` `sample.urls`). `forge lint` sebenar di G. L6 tidak menambah skop.
- G juga: ikut `docs/JUDGES.md` langkah 1–6 sekali di `one-atlas-asus` (butir wakil, kerana pelayar) dan sahkan angka jadual.
- L3: tujuh semakan, fail emas `tests/golden/<id>.json`, `docs/CHECKS.md` dijana (`node scripts/checks-doc.mjs --write`).
- Laman hidup `v0.1.0` (D23); pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Butir wakil terbuka: tangkapan panel P0 `k-fdf4ed9d` (sasaran Ahd 13 Dis 12:00 MYT). Ia BUKAN sekatan.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
