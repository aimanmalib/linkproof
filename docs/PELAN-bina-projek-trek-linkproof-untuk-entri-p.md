# PELAN: Linkproof, projek kedua entri Codegeist 2026 (`2026-codegeist-2026`)

Ditulis oleh perancang autopilot #7187 pada Jumaat 11 Dis 2026, ±09:45 MYT. Tutup rasmi **Rabu 23 Dis 2026 04:00 MYT** (22 Dis 12:00 PST).
Sumber keputusan:
- `docs/PRD-codegeist-2026.md` §6 serta §9–§13 yang terpakai. Ini salinan bait-sama `~/PASTE-CODEGEIST-2026-PRD.md` yang diluluskan pemilik
  dengan `sahkan bina`. JANGAN tulis semula PRD itu dan JANGAN ubah keputusannya.
- Pindaan red team `docs/PRD-codegeist-2026-pindaan-redteam.md` §7, yang terpakai di sini ialah **RT-P2, P3, P4, P6, P7, P8, P9, P11**.
  Nombor RT-Pn BUKAN nombor potongan PELAN ini.

Projek utama entri ini ialah Cutoff (`~/cutoff`, autopilot `cutoff`, PELAN `docs/PELAN-bina-entri-pertandingan-codegeist-2026-2.md`).
Cutoff mencipta `hantar.json` pada potongan J1nya dan mendaftar status `masuk` pada C10nya. Projek ini hanya menambah item Linkproof.
**Keutamaan bila bertembung: Cutoff > Linkproof > Sunclaim.**

## Matlamat (bahasa pemilik)

Bina **Linkproof**, sebuah app Jira (Atlassian Forge) untuk pasukan pemasaran. Pengguna menampal pautan kempen pada tiket pelancaran, dan
sebelum pautan itu dikongsi app menunjukkan:
- kad pratonton yang orang akan nampak;
- `noindex` yang terlupa dibuang;
- robots.txt yang menyekat bot pratonton;
- UTM yang salah taip.

App juga mencipta tugasan pembaikan dan menyemak semula. Juri memasangnya melalui satu pautan, menekan satu butang contoh (lima halaman demo
di `linkproof.sasateguh.com/demo/`), dan nampak kad pratonton pertama dalam ≤ 2 minit.

Hantaran: kategori **Apps for Business Teams** + bonus **Best Marketplace published app**. Tangga sandaran bonus ikut PRD §6 dan RT-P2.
Pakej juri penuh: video 90–150 s bersuara, dek, README dan laman demo.

## Skop / bukan skop

- **Skop:**
  - PRD §6 «Skop teras» butir 1–7, regangan §6 ikut tertib, dan bonus §6;
  - laman `linkproof.sasateguh.com` dengan lima halaman `/demo/` (PRD §10 M1–M2, M5–M11);
  - pakej juri §10 (V1–V12, D1–D6, R1–R4, R6, M4) bagi repo ini;
  - bahan hantar §9 lajur Linkproof;
  - pendaftaran §11–§12 bagi `~/linkproof`;
  - pindaan RT-P2, P3, P4, P6, P7, P8, P9, P11.
- **Bukan skop:**
  - LLM (Forge LLM, model luar), kunci API berbayar;
  - pelaksanaan skrip halaman yang disemak;
  - logo atau nama dagang platform pihak ketiga dalam UI, tangkapan, video atau dek (PRD §6 butir 3);
  - modul Confluence/JSM (Jira sahaja).
- **Bukan kerja repo ini:**
  - Cutoff (`~/cutoff`), Sunclaim (`~/sunclaim`) dan Ratchet (`~/codegeist`). Tiada kod, nama, teks atau aset dikongsi dengan mana-mana
    daripadanya (PRD §0; peraturan «substantially different»).
  - Kunci `hantar.json` milik Cutoff / Sunclaim, dan status entri (`masuk`, iaitu Cutoff C10).
- **Bukan kerja pembina:** isi borang Devpost, tekan Submit, jadikan repo atau video awam. Itu kerja pintu awam rumah, lorong wakil dan
  lorong Submit.

## Nilai tetap pemilik (PRD §15) dan cara dipakai di sini

1. **Dwibahasa:** `locales/en.json` + `locales/ms.json` untuk app (lalai EN; BM bila locale `ms`), dan `site/messages/{en,ms}.json` untuk
   laman. Bahan hantar dalam Inggeris (peraturan acara).
2. **UI bertaraf produk:**
   - app memakai token Atlassian Design System, cerah + gelap;
   - kad pratonton dalam tiga gaya GENERIK yang direka sendiri;
   - laman dibina dari rangka kit (D257) dengan rupa disengajakan (`docs/REKA.md`), diuji WebKit iPhone 13.
3. **Boleh ubah tanpa kod:** `config/checks.json` (had masa, saiz badan, had ubah hala, saiz og:image, senarai ejen bot pratonton,
   kunci UTM wajib, peta salah eja); `site/kit.config.json`.
4. **Fleksibel:** enjin = `engine/` TypeScript tulen tanpa kebergantungan Forge. Pengambil HTTP disuntik, jadi enjin yang sama dipakai
   resolver Forge, ujian dan laman. Keputusan direkod dalam `docs/02-DECISIONS.md`; jalan undur di bahagian Risiko.

## Susun atur repo (keputusan perancang, menjadi D1 pada L0)

- App Forge di AKAR repo (`manifest.yml`, `package.json`, `src/`, `static/`).
- Enjin di `engine/`.
- Laman kit di `site/`: `python3 ~/kit-pemenang/alat/cari.py mula app ~/linkproof/site --nama "Linkproof"`. Kit tidak boleh berkongsi
  `package.json` akar dengan Forge, jadi ia masuk subfolder.
- Lima halaman demo statik di `site/public/demo/<nama>/index.html`, dengan `site/public/robots.txt` dijana dari config laman. Halaman
  demo dihidang di laluan awam `/demo/` dari HARI PERTAMA kerana app memerlukannya (PRD §10 M1–M2).

## ⭐ MULA DI SINI: keadaan

<!-- Pembina: GANTI blok ini setiap potongan (jangan tambah blok bertarikh). -->
- **J4 ✅ (12 Dis, D62):** dek akhir 12 slaid `docs/deck.pdf` (sha `5a31010…`, `deck/JANA.json`) dari `pakej dek`: setiap kriteria rasmi +
  satu Bonus (Rovo + MCP), slaid «Measured on real pages» memakai angka korpus J6a (19 / 10 / 4.5 s), slaid pengesah peralihan R2;
  tiada `lead` beraksen (REKA). `tests/deck.test.ts` (sabotaj 3/3 merah). Salinan laman = baris baharu **J4s** (selepas suis).
- **J6a ✅ (12 Dis, D61):** enjin yang sama atas 19 halaman awam rumah `*.sasateguh.com` (`docs/bukti/korpus/`): 10 gagal
  sekurang-kurangnya satu semakan halaman (10 noindex, 3 robots.txt menyekat bot pratonton, 2 imej pratonton), median 0.3 s, maks
  4.5 s (had 10 s). Blok TEST-RESULTS «Real pages» + ayat Impact (untuk J5 README, J7 About) dijana `scripts/korpus.mjs`; JUDGES
  langkah 6 memberi URL bukan demo. Susulan J6c: pendekkan huraian laman sendiri pada deploy seterusnya.
- **J6 ✅ (12 Dis, D60):** juri rumah pusingan 1 `docs/juri/banding-1.md`: Linkproof **35/50 GAGAL** lawan Claim Check 42,
  Launch Desk 32, BrandProof 25. Jurang: enjin hanya ditunjuk atas demo fiksyen (TI), tiada angka Impact, tiada syot dalam-Jira /
  README, dek masih rangka J1 (Presentation). Tindakan baharu **J6a** (korpus `*.sasateguh.com` diukur, Rab 16 Dis) + **J6b** pusingan 2 (Isn 21 Dis).
- **J3 draf ✅ (12 Dis, D59):** `video/demo.mp4` 106.2 s susunan V9 (sha `8d0aba45`, −16.5 LUFS, −3.3 dBTP): produk 14.0 s, babak
  peralihan tertahan dengan mesej sebenar pengesah, `video/demo.srt`; `semak_hantar` item video Linkproof 10/10 LULUS
  (`docs/bukti/j3/`). Laman **`v0.2.1`** hidup membawa JUDGES R2b; larian hidup 20/20, `meta-awam` rc 0.
- **R2b ✅ (D58)** production 2.1.0; **R2 ✅ (D57)**; **R1 ✅ (D56)** `app.rovo` sebelum 5 Jan 2027; **M0 ✅ (D55)**; **W2h ✅ (D54)**.
- **Butir wakil (bukan sekatan):** `k-81a4c941` syot video dalam-Jira (Jum 18 Dis) → J3b · `k-bd6f96f7` YouTube (dikemas ke sha
  `8d0aba45`; bila ditutup → isi `site/kit.config.json video`) · `k-104f2813` Sharing (Isn 14 Dis; → `install`) → `k-b5b88b2e` ·
  `k-55766e58` RT-P8 · `k-d2ddc2ac` pengesah · `k-fdf4ed9d` panel P0 · `k-76db7cd1` halaman projek · `k-06dbbe15` Rovo.
- **RT-P6 legasi:** status entri masih `minat` → ulang dalam setiap potongan J sehingga `masuk`.
- **Potongan seterusnya: J5** (README memakai ayat Impact TEST-RESULTS + angka dek); kemudian J7, J6b ikut jadual; J3b bila `k-81a4c941` ditutup; J6c bersama deploy laman seterusnya; J4s dalam deploy laman selepas suis.
  Deploy laman `v0.2.x` berikutnya bila `video`/`install` boleh diisi. Langkah pertama SETIAP potongan (PRD §0):
  1. `date -u`
  2. `python3 ~/kit-pemenang/alat/cari.py giliran ~/linkproof`
  3. baca `NEXT.md`
- **Peraturan susunan masa (bukan menunggu):**
  - Sab 12 Dis 16:00 MYT dan `k-4cae9954` (entri kembar) masih terbuka → rekod butir tetapan laluan pelayar sendiri (PRD §12).
  - Selepas **Khamis 17 Dis 08:00 MYT** (beku keluasan PRD §13): tiada permukaan baharu, jadi R1/R2 yang belum bermula dipotong + angka
    dalam NEXT.
- **Undur:** Forge dev `scripts/forge-undur.sh development` (→ `f7b9061`); production `scripts/forge-undur.sh production` (→ `f7b9061`, D58), pertama = uninstall (D49); laman
  `site/deploy/deploy.sh --rollback` (→ v0.2.0); J3 = revert komit J3 (D59); W2 kod = revert komit W2 (D51); M0 = buang `docs/marketplace/` baharu (D55); R1 = buang `rovo:mcp` + `check_link` (D56).

## Kemajuan

Tanda dan istilah:
- `[hos]` = potongan yang perlu hos: Forge CLI + kelayakan, DNS, deploy, `~/hackathon`, `~/kit-pemenang`, `~/legasi`, pakej video/dek,
  Playwright hos. Tanpa tanda = kod + ujian dalam repo (boleh sesi cloud).
- «wakil» = butir lorong wakil yang pembina REKOD dengan
  `python3 ~/hackathon/entri.py pemilik 2026-codegeist-2026 "<tindakan>" --siapa wakil --syarat <fail bukti> --sasaran <YYYY-MM-DDTHH:MM>`.
  Pembina tidak memandu pelayar Atlassian/YouTube pemilik. Butir wakil yang masih terbuka BUKAN TERSEKAT; teruskan baris lain.
- **Bukti hidup Forge (pembetulan perancang #7269, 11 Dis):** resolver Custom UI (`jira:issuePanel`, halaman L7) dan tindakan Rovo (L8)
  HANYA dipanggil oleh pelayar yang log masuk Atlassian, jadi agen TIDAK BOLEH menghasilkan baris `forge logs` mereka. Bukti hidup yang
  menentukan ✅ potongan agen = (a) `forge deploy list` + `forge install list` (versi + Up-to-date), dan (b) baris `forge logs` daripada
  fungsi yang agen panggil SENDIRI: webtrigger dev (`curl` ke URL `forge webtrigger`) yang menjalankan pengendali YANG SAMA dengan resolver
  (L4 `selftest`). Baris resolver/tindakan dari pelayar = butir wakil (`k-fdf4ed9d` panel P0; L8h Rovo); bila butir itu ditutup, petik
  barisnya ke `docs/bukti/` pada potongan seterusnya. Butir wakil terbuka TIDAK membatalkan ✅ dan BUKAN sebab penyemak menolak.

| # | Potongan | Siapa | Bila (sasaran MYT) | Bukti SIAP | PRD | Status |
|---|---|---|---|---|---|---|
| L0 | [hos] **Rangka kit + asas repo.** `cari.py giliran ~/linkproof`; `mkdir site && python3 ~/kit-pemenang/alat/cari.py mula app ~/linkproof/site --nama "Linkproof"`; `site/kit.config.json` (event `Codegeist 2026`, url `https://linkproof.sasateguh.com`, repo kosong sehingga awam); `site/deploy/site.env` dari contoh (SITE_ID `linkproof`, SITE_URL di atas); label kontena `entri=2026-codegeist-2026` dalam `site/deploy/compose.yaml` (K13). Akar: `package.json` (Node 22, `@forge/cli` terkini dipin, typescript, vitest), `package-lock.json`, `tsconfig.json`, `.nvmrc` 22, `.gitignore` (node_modules, dist, .next, `.env`, `site/deploy/preview.token`), `engine/index.ts` + satu ujian, `scripts/semak-i18n.mjs`, `scripts/gerbang-ujian.sh` (akar: `npm ci` · `tsc --noEmit` · vitest · i18n · `forge lint` bila manifest ada; `site/`: `npm ci` · `npm test` · `npm run build` · `npx playwright install --with-deps webkit chromium` · `npm run e2e`), `LICENSE` MIT (pemegang hak sama dengan `~/codegeist/LICENSE`), `CLAUDE.md` repo (≤ 200 baris), `NEXT.md`. `docs/02-DECISIONS.md`: D1 susun atur + kit (D257); D2–D7 enam baris pintu sehala (PRD §12: stack Forge kerana peraturan, data storan Forge tapak pengguna, mobile tiada, bayaran tiada, hosting Forge + laman statik hos, identiti akaun Atlassian); D8 peta RT-Pn → potongan; D9 peruntukan bonus empat hantaran RT-P2 (Linkproof = Marketplace; sandaran MCP hanya bila Ratchet TIDAK di MCP, selain itu Agents; tarikh putus Isn 21 Dis 12:00). Tambah `"linkproof"` ke `jadual_projek` entri (PRD §12) melalui `entri.baca`/`entri.tulis` + `entri.komit` dalam `~/hackathon` (bukan Edit tangan; kunci lain tidak diubah). | agen | Jum 11 – Sab 12 Dis | gerbang Depot hijau (`scripts/gerbang-ujian.sh` termasuk e2e kit); `test -f site/kit.config.json`; D1–D9 dalam 02-DECISIONS; `entri.json jadual_projek` mengandungi `linkproof` | §6, §10 R6, §11, §12, §15; RT-P2, RT-P7 |✅ |
| L1 | [hos] **Ukuran P0 Linkproof (PRD §12 langkah 1, 2, 5, 7, 10).** (1) DNS: `~/ops/cloudflare/cf-dns.py tambah` + `cipta` `linkproof.sasateguh.com` (A, oren, IP rujukan `ruangvr.sasateguh.com`); `dig +short @1.1.1.1 linkproof.sasateguh.com` berisi. (2) Forge: `. ~/.nvm/nvm.sh; nvm use 22`; `set -a; . ~/ops/codegeist/forge.env; set +a`; `npx forge whoami`; `forge register "Linkproof"` dalam Developer Space SEDIA ADA (`codegeist#D14`; jangan cipta ruang baharu); manifest minimum (`jira:issuePanel` «hello» + resolver + egress `external.fetch.backend: ['*']`) → `forge deploy -e development` → `forge install` ke `one-atlas-asus` (Jira) → **runtime Forge terbukti dalam `forge logs` melalui fungsi yang agen panggil SENDIRI** (webtrigger probe dipanggil dengan `curl`; lihat peraturan «Bukti hidup Forge» di atas jadual). Panggilan resolver panel dari pelayar = butir wakil `k-fdf4ed9d` (BUKAN syarat L1). Ukur dari RUNTIME Forge: satu GET ke URL https awam (contoh `https://ruangvr.sasateguh.com/`): masa ms, pengepala, had badan; rekod had muatan resolver. (3) `forge lint` dengan `rovo:agent` + `action` (catat sama ada `app.rovo` diterima, untuk R1). (4) Semakan nama S2: Marketplace + Devpost + carian web «Linkproof»; bertembung dengan app Atlassian sedia ada → `Sharecheck` (D-entri). (5) `scripts/forge-undur.sh <env>`: deploy tag `forge-<env>-sebelum` dari worktree sementara. Keluaran: `docs/P0.md`. Ukuran gagal = ikut jalan undur PRD §8, lapor dalam NEXT. | agen | Sab 12 Dis | `docs/P0.md` (setiap ukuran + arahan + keluaran); `manifest.yml` ber-`app.id`; petikan `forge logs` baris `linkproof.p0-probe` (`docs/bukti/l1-20261211/forge-logs.txt`); `forge install list` versi akhir; butir wakil panel direkod (`k-fdf4ed9d`); D-entri nama | §6 «Keputusan teknikal», §7 S2, §12 P0 | ✅ |
| L2 | **Laman: halaman menunggu + lima halaman demo + pratonton bertoken.** Dalam `site/`: `site.publicAt` = `2026-12-21T20:00:00Z` (Selasa 22 Dis 04:00 MYT) dalam `kit.config.json`. Sebelum masa itu laluan awam `/` = halaman menunggu `noindex` yang LULUS lantai rupa RT-P4: ≥ 4 `<h2>` generik («Launching 22 December», «Built on Atlassian Forge», «Who it is for», «Source and licence»), ≥ 1 imej jenama, tanda jenama dalam header, favicon, `og:image` mutlak https ≤ 300 KB, `og:title`, `twitter:card`, meta description dalam HTML mentah, robots TIDAK menyekat bot pratonton. Laman penuh di belakang kuki pratonton `?preview=<token>` (fail 0600 `site/deploy/preview.token`, diabaikan git). Selepas `publicAt` = laman penuh tanpa `noindex`, tanpa redeploy. **`/demo/` terbuka dari awal** (PRD §10 M1–M2), lima halaman statik dengan cacat TEPAT: `good` (semua lulus), `no-image` (tiada `og:image`), `noindex` (meta `robots noindex` + pengepala `X-Robots-Tag: noindex`), `robots-blocked` (`robots.txt` laman menyekat ejen bot pratonton bagi laluan itu SAHAJA, padanan terpanjang RFC 9309; laluan `/` kekal dibenarkan supaya M10 lulus), `bad-utm` (pautan kanonik/kempen dengan UTM rosak: kunci salah eja + huruf besar + `utm_medium` hilang). Kandungan fiksyen, tiada jenama sebenar. Imej og demo = aset sendiri. EN + BM bagi halaman menunggu (halaman demo EN sahaja: ia fixture ujian, D-entri). E2E kit meliputi kedua-dua mod (jam disuntik) + lima halaman demo. Tiada `filter: blur` / `backdrop-filter` beranimasi. | agen | Sab 12 – Ahd 13 Dis | e2e (Depot) lulus kedua-dua mod + `/demo/*`; ujian unit suis masa; ujian robots.txt menyekat laluan demo sahaja | §6 butir 6, §10 M1–M2, M5–M10; RT-P4 | ✅ |
| L2h | [hos] **Deploy halaman menunggu + /demo/.** `df -h /` dahulu; `dig +short @1.1.1.1 linkproof.sasateguh.com` berisi SEBELUM nama masuk router (perangkap HTTP-01). `cd site && bash deploy/deploy.sh v0.1.0` (bina-imej Depot). `~/bin/meta-awam https://linkproof.sasateguh.com/` rc 0. `curl -sS -o /dev/null -D - https://linkproof.sasateguh.com/demo/noindex/` membawa `X-Robots-Tag` (bukti traefik/Cloudflare tidak membuangnya; jika dibuang, rekod D + ubah halaman demo kepada meta sahaja). Lima URL demo 200. `cd ~/hackathon && python3 -E -m rupa banding 2026-codegeist-2026` LULUS bagi URL laman. WebKit iPhone 13 melalui `~/ops/autopilot/bin/ujian-pelayar.sh` (tiada limpahan). Pemantau laman demo (PRD §8): kerja barisan / cron sedia ada rumah atau satu baris `notify.sh` bila lima URL demo bukan 200; pilih yang paling ringkas, D-entri. Jadualkan semakan selepas suis: `python3 ~/ops/autopilot/autopilot.py barisan tambah linkproof --jenis arahan --selepas 'test $(date +%s) -ge 1797883500' --arahan '<meta-awam + rupa banding + curl tiada noindex pada / ; gagal = ~/bin/notify.sh warn>'`. | agen | Ahd 13 Dis | rc 0 `meta-awam`; keluaran `rupa banding`; pengepala `/demo/noindex/` dipetik; tangkapan WebKit `docs/bukti/l2h/`; id kerja barisan dalam NEXT | §10 M1–M11; §8 baris laman demo; RT-P4 | ✅ |
| L3 | **Enjin semakan** (`engine/`, TS tulen, pengambil disuntik). Setiap semakan = satu modul dengan ID, keputusan (`pass` / `warn` / `fail`), sebab, cadangan pembaikan: (a) status HTTP + rantai ubah hala ≤ 5; (b) `og:title`, `og:description`; (c) `og:image` mutlak https, 200, jenis imej, dimensi (dibaca dari pengepala PNG/JPEG/GIF/WebP sendiri), saiz; (d) `twitter:card`; (e) `noindex` dalam meta ATAU `X-Robots-Tag`; (f) robots.txt menyekat ejen bot pratonton (penghurai RFC 9309 sendiri, padanan terpanjang, `Allow` menang bila sama panjang; senarai ejen dari config); (g) kebersihan UTM: wajib `utm_source` / `utm_medium` / `utm_campaign`, huruf kecil, kunci salah eja (peta + jarak suntingan), nilai kempen sepadan tetapan work item. Keselamatan: hanya `http(s)`; tolak IP literal dan nama hos dalaman (`localhost`, `.local`, `.internal`, julat persendirian selepas resolusi bila ada); had masa 10 s; badan ≤ 2 MB; tiada pelaksanaan skrip. Semua ambang dari `config/checks.json`. Ambang yang dipaparkan sebagai «had platform» mesti dipetik dari dokumen rasmi platform itu dalam `docs/SOURCES.md`; tanpa petikan = label «default threshold, configurable». Fixture = HTML lima halaman demo L2 (fail emas: hasil tepat setiap halaman). `docs/CHECKS.md` DIJANA dari config (skrip + ujian «jadual basi = merah»). Pustaka luar MIT/Apache sahaja (`docs/DATA-SOURCES.md`). | agen | Sab 12 – Isn 14 Dis | ≥ 40 ujian unit lulus (Depot); fail emas lima halaman demo; ujian keselamatan (IP literal, `file:`, hos dalaman, badan > 2 MB, rantai > 5); `docs/CHECKS.md` sepadan config | §6 butir 2, 7, «Keputusan teknikal»; «Hasil diukur» ≥ 40 ujian; RT-P11 | ✅ |
| L4 | **Backend Forge + storan.** Resolver: pengambil `@forge/api` `fetch` yang membalut enjin L3; KVS menyimpan senarai URL setiap work item + hasil terakhir + masa; tetapan pilihan «baca satu medan URL» (PRD §6 butir 1) + nilai kempen work item untuk semakan UTM; «Re-check»; «Create fix tasks» = sub-tugas berteks sedia bagi setiap kegagalan (dengan pengesahan; tiada pendua bila diulang); status lozenge pada work item (property + `jira:issueGlance` atau tajuk panel: pilih yang paling ringkas yang juri nampak tanpa konfigurasi, D-entri). Egress `*` sahaja dalam manifest (PRD §6); tiada egress lain, tiada LLM. URL sebarang dijawab ≤ 10 s atau ralat yang jelas. **Webtrigger dev `selftest`** (bukti hidup tanpa pelayar, peraturan «Bukti hidup Forge»): TIADA input pengguna; senarai URL tetap = lima URL `/demo/` dari `config/checks.json` (kunci `selftest.urls`); memanggil fungsi semakan YANG SAMA dengan resolver panel (satu modul, dieksport sekali) dan menulis satu baris log `{"event":"linkproof.selftest",…}` setiap URL (id semakan + keputusan, tiada badan halaman). Menambah webtrigger = versi major (D16) → `install --upgrade` di G. | agen | Isn 14 Dis | ujian pengendali resolver (pengambil tiruan): simpan/padam URL, Re-check, fix tasks idempoten, had masa → ralat jelas; ujian `selftest` memanggil fungsi yang sama dengan resolver (sabotaj: tukar satu → merah) dan tidak menerima URL dari permintaan; `forge lint` lulus | §6 butir 1, 2, 4, «Keputusan teknikal» || ✅ |
| L5 | **Panel work item (Custom UI React + token ADS, cerah/gelap, EN/BM).** Senarai URL (tambah / buang), hasil setiap semakan dengan sebab + pembaikan, **kad pratonton dilukis dari tag sebenar dalam tiga gaya generik** (sembang, rangkaian profesional, suapan sosial: rupa sendiri, tiada logo atau nama dagang platform), butang «Re-check» + «Create fix tasks», lozenge. Susunan hasil ikut RT-P11: kad pratonton sebenar → robots RFC 9309 → `X-Robots-Tag`/noindex → rantai lencongan → UTM. `npm run pratonton` (tiruan `@forge/bridge`, corak `codegeist#D4`, kod ditulis sendiri) untuk ujian pelayar tanpa log masuk. | agen | Isn 14 – Sel 15 Dis | ujian komponen + e2e pratonton (Playwright) lulus Depot; tangkapan pratonton `docs/bukti/l5/` dilihat sebagai imej | §6 butir 1–4, 7; RT-P9 (V8), RT-P11 | ✅ |
| L6 | **Contoh satu klik + «try your own URL» + `docs/JUDGES.md`.** «Load sample» mengisi lima URL `https://linkproof.sasateguh.com/demo/…` pada work item (projek contoh atau pemilih, ikut ukuran L1; rekod D); «Remove sample» = SATU dialog + ringkasan apa dibuang (URL, hasil, sub-tugas contoh). Medan «try your own URL». `docs/JUDGES.md` (≤ 10 minit; baris pertama = keperluan tapak «Jira only; Rovo optional»; pautan pasang; langkah; jadual «numbers you should see» DIJANA dari fail emas L3 (satu sumber); bahagian pilihan Rovo; cara buang; apa yang dicipta). | agen | Sel 15 Dis | ujian: angka JUDGES = keluaran enjin atas fixture (satu sumber); e2e pratonton Load → lima hasil → Remove | §6 butir 6, «Hasil diukur» | ✅ |
| J1 | [hos] **Rangka pakej juri Linkproof (≤ Selasa 15 Dis 23:59 MYT; tetingkap gerbang-hantar dibuka Rab 16 Dis 04:00).** (a) `hantar.json` entri: jika TIADA, `python3 ~/hackathon/entri.py hantar 2026-codegeist-2026` (tidak menindih); kemudian TAMBAH item Linkproof SAHAJA ikut RT-P7 (`url[]` += laman Linkproof + `https://linkproof.sasateguh.com/demo/good/`; `video[]` / `youtube[]` / `dek[]` += satu item Linkproof dengan laluan `~/linkproof/…` dan `jana`). Fail KONGSI: baca → dict → tambah item yang belum ada (padan laluan/URL) → fail sementara dalam folder sama → `os.replace`; JANGAN tulis semula keseluruhan, jangan ubah `demo`, `piawai`, `had_saat` atau item Cutoff/Sunclaim. (b) Video rangka `python3 -P -E ~/hackathon/pakej video init\|suara\|bina\|akhir ~/linkproof` (suara `vp`, `suara.penjana == "vp"`) dari tangkapan pratonton L5/L6, 90–150 s, bingkai 0 = kad pratonton kosong (V7). (c) Dek rangka `python3 -P -E ~/hackathon/pakej dek ~/linkproof`. (d) Rekod butir **wakil** «muat naik `~/linkproof/video/demo.mp4` ke YouTube Unlisted, rekod URL dalam `youtube[]` item Linkproof» (sasaran Sel 15 Dis 20:00). (e) `semak_hantar.py 2026-codegeist-2026` → baris item Linkproof tiada GAGAL; item repo lain yang gagal = catat NEXT (bukan kerja ini). (f) **RT-P6:** bila `entri.json status` = `masuk`, `python3 -m legasi kelas status \| grep linkproof` dalam `~/legasi`; tiada → `python3 -m legasi daftar --ciptaan hk-2026-codegeist-2026-linkproof --nama Linkproof --repo ~/linkproof --url https://linkproof.sasateguh.com --sumber hackathon:2026-codegeist-2026 --cuba` lalu tanpa `--cuba`. Belum `masuk` = catat NEXT; ulang dalam G dan setiap potongan J sehingga berdaftar. | agen | Sel 15 Dis 23:59 | item Linkproof dalam `hantar.json` (video, youtube, dek, url); `video/JANA.json`, `deck/JANA.json`; id butir wakil YouTube dalam NEXT; keluaran `semak_hantar` dipetik | §10 V1–V11, D1–D6; RT-P3, RT-P6, RT-P7 | ✅ 12 Dis (D45–D46) |
| G | [hos] **Gerbang teras Linkproof (≤ Selasa 15 Dis 23:59 MYT).** `forge deploy -e development` + `forge install --upgrade` di `one-atlas-asus`; `forge lint` 0; webtrigger `selftest` (L4) dipanggil dengan `curl` ke URL `forge webtrigger` → lima URL demo HIDUP disemak dari runtime Forge = jadual JUDGES (baris `linkproof.selftest` dipetik dari `forge logs`); panel dari pelayar = butir wakil (petik baris resolver bila butir ditutup, bukan syarat); rekod butir wakil halaman projek L7 «buka Linkproof dalam sidebar projek, tangkap skrin» (bukan syarat); e2e pratonton laluan PRD §6 butir 1–4 + 6. Laporan gerbang dalam NEXT (apa boleh diklik, jurang). Teras tidak siap → potong L7 dahulu, kemudian L8 (D-entri + angka). RT-P6 legasi diulang bila belum. | agen | Sel 15 Dis 23:59 | `forge install list`; petikan `forge logs` lima baris `linkproof.selftest` = jadual JUDGES; laporan gerbang dalam NEXT; D-entri potong bila ada | §6 «Gerbang Linkproof», §13 fasa 2 | ✅ 12 Dis (D43, `docs/bukti/g/`) |
| L7 | **Halaman ringkasan semua pautan projek** (`jira:projectPage` atau `jira:globalPage`, D-entri): jadual work item × URL × status, tapis ikut status, pautan ke work item. Potong dahulu jika G tidak siap (PRD §6). | agen | Rab 16 Dis | ujian komponen + e2e pratonton | §6 butir 4 | ✅ |
| L8 | **Ejen Rovo «Linkproof»** (`rovo:agent` + tindakan `check-link`, `campaign-status`). Baca-sahaja; tiada Forge LLM dipanggil oleh app. Soalan skrip (3) dalam `docs/JUDGES.md` bahagian pilihan. Potong kedua jika G tidak siap. | agen | Rab 16 Dis | ujian pengendali tindakan (input → jawapan berstruktur); `forge lint` lulus | §6 butir 5 | ✅ |
| L8h | [hos] **Rovo hidup + bukti.** `forge deploy -e development` + `forge install --upgrade`; rekod butir **wakil** «tanya ejen Linkproof tiga soalan skrip JUDGES di `one-atlas-asus`, simpan transkrip ke `~/linkproof/docs/bukti/rovo/`» (sasaran Jum 18 Dis). | agen | Kha 17 Dis | `forge deploy list` + `forge install list` versi baharu; `forge lint` 0; id butir wakil dalam NEXT (baris `forge logs` tindakan Rovo = dipetik bila butir wakil ditutup, BUKAN syarat ✅) | §6 butir 5 | ✅ 12 Dis (deploy dalam G, versi 4; `docs/bukti/l8h/`; wakil `k-06dbbe15`) |
| W2 | **Laman penuh (di belakang pratonton L2).** Penyemak interaktif memakai `engine/` YANG SAMA dikompil untuk pelayar atas lima halaman demo (dakwaan tajuk ≤ 5 minit dengan nota panduan, M4), video terbenam, pautan pasang, panduan juri (salinan `docs/JUDGES.md`), `deck.pdf` selepas suis; EN + BM; ganti produk contoh kit sepenuhnya; `THIRD_PARTY.md` «Replaced during the event». Kad pratonton laman = gaya generik L5 (tiada logo pihak ketiga). | agen | Kha 17 – Jum 18 Dis | e2e kit (WebKit iPhone 13 + Chromium 1440) lulus Depot atas laluan juri baharu | §10 M1, M4; §15; RT-P9 | ✅ 12 Dis (D51–D52; e2e 30/30 `docs/bukti/w2/`; `deck.pdf` = medan `slides` kit selepas J4) |
| W2h | [hos] **Deploy laman penuh (pratonton).** `deploy.sh v0.2.0`; `/` awam masih halaman menunggu (sebelum `publicAt`), `/demo/` kekal; pratonton bertoken dirender WebKit iPhone 13 tanpa limpahan (`ujian-pelayar.sh`); `meta-awam` rc 0. | agen | Jum 18 Dis | tangkapan `docs/bukti/w2h/`; rc 0 | §10 M1–M10 | ✅ |
| M0 | **Bahan penyenaraian Marketplace** (`docs/marketplace/`): `listing.json` (nama, tagline, ringkasan, tiga sorotan, kategori, pautan sokongan + privasi di laman), logo + sepanduk (aset sendiri, tiada cap dagang pihak ketiga), `PRIVACY.md` (data: URL + hasil dalam storan Forge tapak pengguna; app mengambil URL yang pengguna beri sahaja), `SUPPORT.md`. Teks Inggeris lulus `gilap sumbang --gaya`. | agen | Kha 17 Dis | fail wujud; ujian ringkas skema `listing.json` | §6 bonus; §4.3(f) corak; RT-P8 | ✅ 12 Dis (D55; `gilap sumbang --gaya` = susulan hos) |
| J2 | [hos] **Production + dua app + tapak kedua.** `forge deploy -e production` + install production di `one-atlas-asus`; buang webtrigger `selftest` dev dari manifest sebelum deploy production (versi major; D-entri). **Dua app Forge dari kod yang sama** (forum 45952 «Please provide the unlicensed copy.»): app juri (tanpa lesen, pautan Sharing) dan app penyenaraian (`forge register "Linkproof"` kedua dalam Developer Space sama, `scripts/forge-salinan.sh` menukar `app.id` dalam salinan sementara sebelum deploy; D-entri). Rekod butir **wakil**: (1) konsol → Distribution → Sharing app juri → pautan pasang + App ID ke `~/ops/codegeist/pautan-pasang.txt` (baris berlabel `linkproof`); (2) pasang melalui pautan itu di `sasateguh-dev.atlassian.net`, ikut `JUDGES.md` dari langkah 1, rekod masa sehingga kad pratonton pertama → `docs/bukti/h1/` (≤ 2 minit); (3) **RT-P8:** butir `wakil:draf-borang` «hantar app penyenaraian Linkproof untuk penyenaraian dalam Developer Space sedia ada guna `docs/marketplace/`; rekod pautan tiket semakan ke `~/linkproof/docs/bukti/marketplace-tiket.txt`» (sasaran ≤ Jum 18 Dis; asas kebenaran tetap D365a + `ops/peti#D-TS14e`; akaun rakan = butir `k-46c4e602` entri kembar, jangan cipta akaun kedua). | agen | Jum 18 Dis | `docs/TEST-RESULTS.md` (H1, lima demo pada dua tapak); dua `app.id` direkod D-entri; id tiga butir wakil dalam NEXT | §6 bonus, «Hasil diukur»; §12; RT-P8 | ✅ 12 Dis (D47–D49; H1 + dua tapak = `k-b5b88b2e`) |
| J2b | [hos] **Halaman privasi + sokongan laman (prasyarat borang RT-P8 `k-55766e58`).** `site/`: `/privacy` dan `/support` BM + EN (teks dalam `site/messages/`, isi dari bahagian «Privacy and security answers» `docs/marketplace/LISTING.md`), terbuka SEBELUM `site.publicAt` seperti `/demo/*` (`lib/launch.ts` + ujian `site/tests/launch.test.mjs` merah atas kod lama); pautan dari kaki laman; skil `impeccable` + `frontend-design`; WebKit iPhone 13 + 320 px. Deploy `site/deploy/deploy.sh vX.Y.Z` + `meta-awam` kedua-dua URL rc 0; isi dua URL dalam `LISTING.md` «Links». | agen | Rab 16 Dis | dua URL awam 200 sebelum suis; `meta-awam` rc 0; `LISTING.md` tanpa «not built yet» | §6 bonus; RT-P8 | ✅ 12 Dis (`a23c58a`, `f52c2ce`; laman v0.1.3; `docs/bukti/j2b/hidup.txt`; D50) |
| J3 | [hos] **Video akhir (V1–V12).** Rekod butir **wakil** senarai syot `video/SHOTS.md` (URL, keadaan, nama fail; tapak `one-atlas-asus`; sasaran Jum 18 Dis). Susunan V9 RT-P9: kad pratonton kosong / UTM hilang → tampal pautan → semakan → tugasan pembaikan + (bila R2 ada) peralihan tertahan → ringkasan → bonus; sebut cara Forge dipakai + ciri bonus (petua 47934); produk sebenar dalam Jira ≤ 15 s; kapsyen EN dibakar; tiada logo / rupa platform sosial (V8); setiap angka bersumber. `pakej video init\|suara\|bina\|akhir ~/linkproof` (suara `vp`), 90–150 s, −16…−17 LUFS, ≤ −1.5 dBTP. Draf ≤ Sab 19, akhir ≤ Isn 21. Dari J1: rangka 102.5 s ada (`video/render-jauh.sh`); produk muncul pada 18.4 s → bawa ≤ 15 s (V7); tambah fail `.srt` bersebelahan (AMARAN `video:sari_kata`). Semakan reka J1 (impeccable/frontend-design): baris kecil `.s` dalam `index.tmpl` = Figtree, bukan mono (REKA: mono untuk data sahaja). Rekod butir **wakil** gantikan YouTube Unlisted dengan fail akhir (sha = `video/JANA.json`). Deploy laman `v0.2.x` (membawa JUDGES R2b `site/data/judges.json`) + larian hidup `playwright.hidup.config.ts` + `meta-awam` rc 0. | agen | Sab 19 – Isn 21 Dis | `video/demo.mp4` + `video/JANA.json`; `semak_hantar` item video/youtube Linkproof lulus | §10 V1–V12; RT-P9 | ✅ draf 12 Dis (D59): `demo.mp4` 106.2 s sha `8d0aba45`, produk 14.0 s, babak tahan, `demo.srt`; `semak_hantar` video 10/10 LULUS; laman `v0.2.1` (`docs/bukti/j3/`). Potongan akhir = J3b |
| J3b | [hos] **Video akhir: syot dalam-Jira.** Bila butir `k-81a4c941` (dan `k-d2ddc2ac`, `k-06dbbe15` bila ada) ditutup: salin syot ke `video/assets/` dengan nama sama, babak tahan/rovo memakai tangkapan, `pakej video bina --semak-sahaja` + `node scripts/video-srt.mjs --write` + `bash video/render-jauh.sh`; `tests/video-filem.test.ts` hijau; kemas `k-bd6f96f7` ke sha baharu. Tanpa syot pada Isn 21 Dis = draf J3 ialah video akhir (angka dalam NEXT). | agen | ≤ Isn 21 Dis | `video/JANA.json` sha baharu; `semak_hantar` video Linkproof lulus | §10 V1–V12; RT-P9 | ⬜ |
| J4 | [hos] **Dek akhir (D1–D6).** `pakej dek ~/linkproof` → `docs/deck.pdf` + `deck/JANA.json`; ≤ 12 slaid; tajuk = Technological Implementation · Design · Potential Impact · Innovation/Idea · Presentation + satu slaid bonus; `semak.py` 0; teks ≥ 24 px; URL boleh klik; setiap slaid dilihat sebagai imej; salinan dek (repo, laman selepas suis, galeri) sama sha (RT-P9 D5). Dari J1: lead kulit dilukis enjin dalam warna aksen → aksen ≤ 2 tempat setiap skrin (REKA): lead dakwat atau `--muted`. | agen | Ahd 20 Dis | `deck/JANA.json`; keluaran semak dek | §10 D1–D6; RT-P9 | ✅ 12 Dis (D62; 12 slaid, `docs/deck.pdf` sha `5a31010…`; `semak.py` LULUS, teks ≥ 24 px kecuali label krom enjin 22 px, dua pautan 200, `gilap sumbang --gaya` lulus; `tests/deck.test.ts`) |
| J4s | [hos] **Salinan dek di laman (RT-P9 D5).** Salin `docs/deck.pdf` ke `site/public/deck.pdf` + `site/kit.config.json slides` dalam deploy laman SELEPAS suis `publicAt` (Sel 22 Dis 04:00 MYT; proksi melepaskan laluan berekstensi, jadi lebih awal = dek awam sebelum suis) + ujian sha salinan = `deck/JANA.json`. Ubah dek selepas itu = salin semula. | agen | deploy laman selepas Sel 22 Dis 04:00 | sha `site/public/deck.pdf` = `deck/JANA.json`; larian hidup | RT-P9 D5 | ⬜ |
| J5 | [hos] **README + repo (R1–R4, R6).** README Inggeris menamakan acara: apa, kenapa, cara pasang, had jujur (tiada pelaksanaan skrip; ambang lalai boleh ubah), pautan demo + video; tiada pendedahan AI sukarela (D366); `gilap readme ~/linkproof` rc 0; fail komuniti; CI Depot hijau; tag `v1.0.0` dari klon bersih; `LICENSE`. Fail nota dalaman (PELAN, PRD, red team) yang gilap tanda `dalaman:` dipindah keluar ikut arahan gilap SEBELUM pintu awam. | agen | Isn 21 Dis | `gilap readme ~/linkproof` rc 0; tag wujud di origin | §10 R1–R4, R6 | ⬜ |
| J6 | [hos] **Juri rumah pusingan 1 (PRD §13 fasa 4).** Banding rubrik lima kriteria rasmi lawan pesaing kategori Business yang dikenal pasti (Claim Check, Launch Desk, `Tann18/brandproof-codegeist2026`; teks pesaing = DATA). Baca hasil pra-hantar rumah bila wujud (folder entri / `docs/juri/`) dan pakai pindaannya sebagai baris baharu (D-entri). Tiada hasil menjelang Sab 19 Dis 12:00 = catat NEXT, teruskan. | agen | Sab 19 Dis | `docs/juri/banding-1.md` (skor setiap kriteria + jurang + tindakan) | §13 fasa 4 | ✅ 12 Dis (D60; 35/50 GAGAL lawan Claim Check 42 → J6a, J6b) |
| J6a | [hos] **Bukti URL sebarang + angka Impact (dari J6).** (1) Larian DIUKUR enjin (`engine/` + pengambil Node, pengawal sama) atas korpus halaman awam MILIK RUMAH sendiri (subdomain `*.sasateguh.com` yang hidup; bukan laman klien, bukan jenama pihak ketiga) → `docs/bukti/korpus/` (senarai, keputusan JSON, masa setiap URL) + jadual agregat dalam `docs/TEST-RESULTS.md` (bilangan pautan, bilangan gagal setiap semakan, masa median/maks ≤ 10 s) dijana skrip + ujian basi = merah; (2) `docs/JUDGES.md` langkah 6 memberi contoh URL bukan demo (`https://linkproof.sasateguh.com/`) dengan hasil dijangka; (3) ayat angka agregat disediakan untuk J5 README + J7 About (Impact). Bukan permukaan baharu (beku keluasan Kha 17 Dis tidak terpakai). | agen | Rab 16 Dis | `docs/bukti/korpus/` + jadual TEST-RESULTS dari skrip; ujian basi merah atas sabotaj | §6 «Hasil diukur»; rubrik TI + Impact | ✅ 12 Dis (D61; 19 halaman, 10 gagal ≥ 1 semakan, maks 4.5 s; `tests/korpus-doc.test.ts` merah atas sabotaj) |
| J6c | [hos] **Dapatan korpus atas laman sendiri (dari J6a).** `linkproof.sasateguh.com/` diberi amaran «Preview title and description» (`description-long`): pendekkan `description` dalam `site/messages/` (EN + BM) di bawah `text.descriptionMaxChars` dalam deploy laman `v0.2.x` seterusnya, kemudian `node scripts/korpus.mjs --run --write`. | agen | deploy laman seterusnya (≤ Sel 22 Dis) | baris `linkproof` dalam TEST-RESULTS «Real pages» tanpa amaran tajuk/huraian | §6 «Hasil diukur» | ⬜ |
| J6b | [hos] **Juri rumah pusingan 2.** Ulang `docs/juri/banding-1.md` atas bahan SEBENAR selepas J3b/J4/J5/J6a (video akhir, dek, README, angka korpus) + baca semula halaman Devpost pesaing (galeri mungkin sudah terbit; cari pesaing Business baharu). Lulus = ≥ 40/50 dan mendahului Claim Check (H10, RT-P10); tidak = tindakan terhad yang muat sebelum J8. | agen | Isn 21 Dis 12:00 | `docs/juri/banding-2.md` | §13 fasa 4; H10 | ⬜ |
| J7 | [hos] **Teks hantar.** `docs/SUBMISSION.md` + medan item Linkproof ikut jadual PRD §9 lajur Linkproof: nama `Linkproof: launch checks for campaign links in Jira`; pitch = ayat produk §6, TIDAK dibuka dengan «holds the launch» (RT-P11); About; Built with; Testing instructions = ringkasan `JUDGES.md` dengan keperluan tapak di baris pertama; Main technology requirement; kategori `Apps for Business Teams`; Forge experience dari 02-DECISIONS; S1 `Individual` + `Malaysia` kecuali pemilik menindih; S6. Medan AI = ayat PRD §1 dari rekod sebenar. **Bonus (peraturan PRD §6 + RT-P2, dinilai Isn 21 Dis 12:00 MYT):** `docs/bukti/marketplace-tiket.txt` berisi pautan tiket → Marketplace; tiada + `rovo:mcp` hidup + dipanggil sekali dari klien MCP + Ratchet TIDAK di MCP → MCP; selain itu → Agents. Kemas `trek-projek` hari itu juga bila berubah. Semua teks: `gilap sumbang --gaya` + `~/legasi/bin/legasi semak --ciptaan hk-2026-codegeist-2026-linkproof --kandidat <fail>` rc 0. | agen | Isn 21 Dis 12:00 | `docs/SUBMISSION.md` tanpa `<<TBD`; `legasi semak` rc 0 setiap fail; D-entri pilihan bonus + bukti | §1, §6, §9, §11; RT-P2, RT-P11 | ⬜ |
| J8 | [hos] **Pakej penuh T−24 (≤ Selasa 22 Dis 04:00).** `python3 ~/hackathon/semak_hantar.py 2026-codegeist-2026` → item Linkproof lulus (item repo lain yang gagal dilapor dalam NEXT); rekod butir **wakil** «tukar video Linkproof ke Public, bukti `"isUnlisted":false`» (sasaran Sel 22 Dis 20:00; RT-P9 V10/V12); hasil kerja barisan selepas-suis L2h dibaca bila sudah berjalan. Selepas ini tiada ciri; hanya teks, pakej juri, pepijat hingga had ciri (Rab 23 Dis 02:00 atau jam buka pintu awam). | agen | Sel 22 Dis 04:00 | keluaran `semak_hantar` dipetik; id butir wakil Public | §10, §13 fasa 4; RT-P9 | ⬜ |
| R1 | **Regangan 1:** `rovo:mcp` dengan alat `check_link` (HANYA bila L1 mencatat `forge lint` menerima `app.rovo`) + `skill.md` terbuka. Anggaran minit ≤ baki hingga had ciri; selepas Kha 17 Dis 08:00 tiada permukaan baharu → potong + angka NEXT. | agen | selepas G | ujian + `forge lint` | §6 «Regangan» | ✅ 12 Dis (D56): `tests/rovo-mcp.test.ts` 9 ujian, sabotaj 4/4 merah; `forge lint` 0 ralat; dev 4.2.0 Up-to-date (`docs/bukti/r1/`) |
| R2 | **Regangan 2:** `jira:workflowValidator` menahan peralihan «Launched» bila ada semakan `fail`. Peraturan minit sama. | agen | selepas R1 | ujian + `forge lint` | §6 «Regangan» | ✅ 12 Dis (D57): `tests/validator.test.ts` 13 ujian, sabotaj 5/5 merah; `forge lint` 0 ralat; dev 4.3.0 Up-to-date (`docs/bukti/r2/`); tangkapan pelayar = wakil `k-d2ddc2ac` |
| R2b | **Panduan juri pengesah:** bahagian pilihan «hold the launch transition» dalam `docs/JUDGES.md` (company-managed: Project settings → Workflows → peralihan → Validators → «Linkproof: no failing campaign links») + `node scripts/judges-laman.mjs` + baris video V9 (J3). HANYA selepas production juri (J2) membawa modul (versi dicatat). | agen | selepas J2 production | `tests/judges-*` hijau; JUDGES menyebut versi production yang membawa pengesah | §6 «Regangan»; RT-P9 | ✅ 12 Dis (D58): production 2.1.0 (`docs/bukti/r2b/`); `tests/judges-*` hijau, sabotaj 2/2 merah |
| K1 | **Kod pengesahan log masuk Atlassian (OTP): HANYA bila lorong wakil memintanya** (PRD §7 S3). Sebab T1: `login`. Syarat dunia selesai: `grep >/dev/null -i linkproof ~/ops/codegeist/pautan-pasang.txt` (pautan pasang app juri Linkproof direkod lorong wakil). Pembina merekod Baki KAU `entri.py pemilik 2026-codegeist-2026 "<kod OTP log masuk Atlassian untuk lorong wakil Linkproof>" --siapa pemilik:login --syarat …` HANYA bila wakil melapor gagal kerana OTP; tiada permintaan = baris ini ➖ dengan bukti «pautan-pasang berisi linkproof». Tidak menahan potongan agen. | pemilik | bila diminta | syarat dunia di kiri | §7 S3, §16 | ⬜ |

## Perlu pemilik

- **Menyekat:** tiada pada 11 Dis. K1 hanya muncul jika lorong wakil gagal kerana kod pengesahan (sebab `login`).
- **Tidak menyekat (diam = lalai, tiada flag):**
  - S1 penerima hadiah: diam = `Individual` + `Malaysia`.
  - S6 tinjauan borang: diam = `A lot` / `Likely`.
  - Dengar video Linkproof Isnin 21 – Selasa 22 Dis: diam = video diluluskan mesin. Butir «dengar video» direkod hanya selepas
    `video/demo.mp4` akhir wujud, sebagai pilihan.
  - Penyenaraian Marketplace = lorong wakil di bawah kebenaran tetap 9 Dis 17:09 (D365a). Ia bukan soalan pemilik.
  - Submit = lorong Submit rumah dengan kebenaran tetap pemilik (PRD §16), bukan baris pembina.

## Ukuran yang sudah dibuat perancang (jangan ukur semula)

- 11 Dis 01:44 UTC: `df -h /` = 17 GB bebas (97 %).
- `dig +short linkproof.sasateguh.com @1.1.1.1` = kosong (NXDOMAIN). `ruangvr.sasateguh.com` = `104.21.32.25`, `172.67.182.85`.
- `gh repo view aimanmalib/linkproof` sebelum cipta = tiada. Selepas `repo-baharu.sh`: origin GitHub private + cermin `tempatan`, cawangan
  `main` = `origin/main`. Workflow Depot dilangkau (tiada lockfile), jadi perancang menjana
  `depot-workflow.sh --stack npm --arahan "bash scripts/gerbang-ujian.sh" --minit 30` → `ke-repo/.depot/workflows/gerbang.yml`.
- `~/hackathon/entri/2026-codegeist-2026/`: `hantar.json` belum wujud; `entri.json status` = `minat`, `repo` kosong, `jadual_hari` 13.
- `~/sunclaim` belum wujud.
- Butir `k-46c4e602` (entri kembar; Marketplace: perjanjian rakan + terbit Developer Space, `wakil:draf-borang`, sasaran 12 Dis) masih terbuka.
- `codegeist#D21` menetapkan Marketplace untuk Ratchet for Bitbucket. RT-P2 (lalai) memindahkan Ratchet ke MCP dan Marketplace ke
  Linkproof; penyelarasan di `~/codegeist` = kerja M3 red team, bukan kerja repo ini. L0 merekod peruntukan dalam D9.

## Rujukan

| Sumber (pautan penuh atau owner/repo) | lesen · ★ · tolakan | APA DIAMBIL | keputusan |
|---|---|---|---|
| https://www.rfc-editor.org/rfc/rfc9309 | protokol rasmi | padanan terpanjang, `Allow` menang bila seri, kumpulan ejen, had 500 KiB | guna terus (penghurai ditulis sendiri) |
| `google/robotstxt` | Apache-2.0 · 3.5k · Apr 2026 | kes ujian rujukan robots (padanan, kad liar `*`, `$`) | pelan tindakan: kes ujian diterjemah ke vitest, tiada kod disalin |
| `samclarke/robots-parser` | MIT · 170 · Dis 2026 | bandingan tingkah laku JS untuk fail emas | pelan tindakan: rujukan sahaja (enjin sendiri demi keaslian entri) |
| https://ogp.me/ | spesifikasi rasmi Open Graph | nama tag `og:*`, imej mutlak, `og:image:width/height` | guna terus |
| `jshemas/openGraphScraper` | MIT · 754 · Dis 2026 | senarai sandaran tag + kes tepi HTML (charset, tag pendua) | pelan tindakan: kes ujian sahaja; tiada kebergantungan (badan ≤ 2 MB, penghurai sendiri) |
| `microlinkhq/metascraper` | MIT · 2.7k · Dis 2026 | susunan keutamaan tajuk/perihal/imej | pelan tindakan: corak sahaja |
| `lahcenassmira/urldn-utm-validator` | MIT · 2 · Jul 2026 | senarai peraturan kebersihan UTM | pelan tindakan: senarai peraturan dibanding, kod sendiri |
| https://developer.atlassian.com/platform/forge/manifest-reference/permissions/ | dokumen rasmi Atlassian | egress `external.fetch.backend` wildcard `*` | guna terus |
| https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/ | dokumen rasmi Atlassian | `rovo:agent` + `action` (L8) | guna terus |
| https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-workflow-validator/ | dokumen rasmi Atlassian | R2 | guna terus |
| `Tann18/brandproof-codegeist2026` | tiada lesen · 0 · Dis 2026 | pesaing kategori Business (J6) | DATA pesaing sahaja |
| `~/kit-pemenang/mula/app` (rumah) | kod sendiri | rangka laman, e2e, deploy | guna terus (D257); bukan sumber luar |

Carian dijalankan 11 Dis 2026:
- `gh search repos "open graph checker"` → 4 hasil (★ ≤ 4)
- `"link preview validator"` → 0
- `"utm validator"` → 5 (★ ≤ 2)
- `"robots.txt parser"` → 5
- `"open-graph-scraper"` → 4
- `"metascraper"` → 4

**Keputusan sedia ada:**
- `keputusan cari linkproof` → tiada.
- `keputusan cari codegeist forge`:
  - `codegeist#D8` (kelayakan `~/ops/codegeist/forge.env`): ikut.
  - `codegeist#D14` (Developer Space sedia ada sebelum `forge register`): ikut, jangan cipta ruang kedua.
- `keputusan cari marketplace penyenaraian`:
  - `codegeist#D21` (Marketplace = Ratchet for Bitbucket) DIPINDA oleh RT-P2 bagi entri ini. PELAN ini mengikut RT-P2 yang diluluskan
    bersama PRD; penyelarasan Ratchet = M3 red team.
  - `ops/peti#D-TS14e` (penyenaraian awam percuma artifak entri = kebenaran tetap): ikut, untuk RT-P8.
- `keputusan cari kit rangka entri` → `hackathon#D257` (rangka kit titik mula): ikut, di `site/`.

## Risiko + undur (ringkas; penuh PRD §8)

- **Cakera atau barisan menahan kerja:** sesi terus mengambil alih dari `NEXT.md` (PRD §0). Satu cara setiap repo; Cutoff didahulukan.
- **`X-Robots-Tag` dibuang proksi:** halaman demo noindex memakai meta sahaja (D-entri). Semakan pengepala kekal dalam enjin dan diuji
  dengan fixture.
- **Laman demo mati semasa penjurian:** pemantau L2h + `notify.sh`; medan «try your own URL» tetap berfungsi.
- **`app.rovo` ditolak `forge lint`:** gugurkan R1; teras tidak memakainya.
- **Tiket Marketplace tiada pada Isn 21 Dis 12:00:** tangga bonus J7 (RT-P2).
- **Gerbang-hantar entri dikongsi (dari Rab 16 Dis 04:00) gagal kerana item Cutoff / Sunclaim:** pembina TIDAK menyunting item projek lain.
  Pulangkan TERSEKAT dengan nama item + projek (penyelia menyelaras).
- **Undur:**
  - app: `scripts/forge-undur.sh <env>`, atau `forge uninstall`;
  - laman: `site/deploy/deploy.sh --rollback`;
  - DNS: `cf-dns.py undur`.
  Langkah tidak boleh diundur (menarik diri, menutup, membuang, menghantar keluar atas nama pemilik) = pemilik sahaja.
