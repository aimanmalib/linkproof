# Linkproof — peraturan repo

App Jira (Atlassian Forge) yang menyemak pautan kempen dari work item: kad pratonton, `noindex`/`X-Robots-Tag`, robots.txt yang
menyekat bot pratonton (RFC 9309), rantai ubah hala, kebersihan UTM. Projek kedua entri Codegeist 2026; Cutoff ialah projek utama.

## Baca dahulu
- `NEXT.md` (satu langkah seterusnya) · `docs/PELAN-bina-projek-trek-linkproof-untuk-entri-p.md` (blok ⭐ + Kemajuan).
- `docs/PRD-codegeist-2026.md` §6 + pindaan red team: DILULUSKAN pemilik, jangan sunting.
- `docs/02-DECISIONS.md` sebelum menukar susun atur, pustaka atau modul Forge.

## Susun atur
- Akar = app Forge (`manifest.yml`, `src/` resolver, `static/` Custom UI). Node 22: `. ~/.nvm/nvm.sh; nvm use 22`.
- `engine/` = semakan TS tulen, tiada import Forge; pengambil HTTP disuntik. Ujian di `tests/` (vitest).
- `config/checks.json` = semua ambang + senarai (had masa, saiz badan, had ubah hala, ejen bot pratonton, kunci UTM). Kod membaca;
  kod tidak menyimpan nilai.
- Ubah `config/checks.json` atau `locales/en.json` → `node scripts/checks-doc.mjs --write` (`docs/CHECKS.md` basi = ujian merah);
  fail emas `tests/golden/` dikemas dengan `npx vitest run tests/engine-demo.test.ts -u` + baca diff.
- `docs/JUDGES.md` blok angka = `node scripts/judges-doc.mjs --write` (dari fail emas + `sample.urls`; basi = ujian merah);
  ubah JUDGES.md → `node scripts/judges-laman.mjs` (salinan `/judges` laman).
- Ubah `engine/`, `locales/`, `config/checks.json` atau `src/site/engine.ts` → `node scripts/enjin-laman.mjs` (bundel penyemak laman, D51).
- Bahan Marketplace `docs/marketplace/`: `listing.json` = sumber, `LISTING.md` mesti sama (ujian); imej = `node scripts/marketplace-aset.mjs` (D55).
- `locales/{en,ms}.json` = teks app; `scripts/semak-i18n.mjs` memastikan kunci sama.
- `site/` = laman kit (Next) dengan `/demo/` statik; konfigurasi `site/kit.config.json`, teks `site/messages/`.
- Selepas deploy laman: `cd site && ~/ops/autopilot/bin/ujian-pelayar.sh npx playwright test -c playwright.hidup.config.ts`
  (spec e2e yang sama atas asal hidup melalui token pratonton, D54); tangkapan ke `LP_BUKTI=<folder>` (relatif = dari akar repo, D68; lalai = folder bukti autopilot/tmp, D67).

## Gerbang
- `bash scripts/gerbang-ujian.sh` = suite penuh (Depot CI). Di hos jalankan satu fail ujian sahaja.
- Forge CLI = `npx forge` (devDependency). Kelayakan `~/ops/codegeist/forge.env` dalam shell larian sahaja; jangan cetak/log.
- Bina = `npm run bina` (esbuild → `dist/*.cjs` + `static/*/build`, D10); CI = `scripts/semak-manifest.mjs`, bukan `forge lint`.
- Deploy = `scripts/forge-deploy.sh <env>`; undur = `scripts/forge-undur.sh <env>`. Perubahan skop/egress/modul = versi major
  (`--terima-major` + `forge install --upgrade`; production perlu admin tapak) — elak selepas pautan juri dikongsi (D16).
- Proksi egress Forge menolak `http://`; `Response.url` = URL proksi (P0 §3, D11–D12).

## Larangan ringkas
- Tiada LLM / kunci API berbayar; tiada pelaksanaan skrip halaman yang disemak; hanya `http(s)`; tolak IP literal + hos dalaman.
- Tiada logo atau nama dagang platform pihak ketiga dalam UI, tangkapan, video, dek. Halaman demo = kandungan fiksyen.
- Tiada kod, nama, teks atau aset dikongsi dengan `~/cutoff`, `~/sunclaim`, `~/codegeist`.
- Pustaka rujukan (openGraphScraper, metascraper, robots-parser, google/robotstxt) = corak dan kes ujian sahaja, ditulis sendiri.
- Nama servis compose berawalan projek (`linkproof-web`), bukan `web`.
