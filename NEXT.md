# NEXT — Linkproof

**Langkah seterusnya: L4 — backend Forge + storan** (PELAN baris L4): resolver membalut `checkUrl` (`engine/index.ts`) dengan
pengambil `@forge/api` `fetch` (`redirect: "manual"`, bentuk `Fetcher` enjin); KVS = URL setiap work item + hasil terakhir + masa;
«Re-check»; «Create fix tasks» idempoten; lozenge; webtrigger dev `selftest` (lima URL demo dari `config/checks.json`
`selftest.urls`, fungsi YANG SAMA dengan resolver). Webtrigger = versi major (D16).

Keadaan:
- L3 siap (D24–D26): tujuh semakan, 108 ujian lulus, fail emas `tests/golden/<id>.json`, `docs/CHECKS.md` dijana
  (`node scripts/checks-doc.mjs --write` selepas ubah config/locales). Sabotaj: `docs/bukti/l3/sabotaj.txt`.
- URL sampel L6 = href CTA setiap halaman demo (`tests/helpers/demo-site.ts` `campaignUrl`), bukan `/demo/<id>` kosong.
- Laman hidup `v0.1.0` (D23); pemantau cron `LINKPROOF-PANTAU`; semakan selepas suis = kerja barisan **#7297**.
- Fakta P0 mengikat L4: D11 (`http://` ditolak proksi Forge), D12 (ubah hala manual), D13 (satu URL setiap panggilan).
- Butir wakil terbuka: tangkapan panel P0 `k-fdf4ed9d` (sasaran Ahd 13 Dis 12:00 MYT). Ia BUKAN sekatan.
- Sab 12 Dis 16:00 MYT: jika butir `k-4cae9954` entri kembar masih terbuka, rekod butir tetapan laluan pelayar sendiri (PRD §12).
