<p align="center"><img src="docs/readme/logo.png" width="112" height="112" alt="Linkproof logo"></p>

<h1 align="center">Linkproof</h1>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-181818" alt="License: MIT"></a> <img src="https://img.shields.io/badge/Atlassian%20Forge-Jira%20app-181818" alt="Atlassian Forge Jira app"> <img src="https://img.shields.io/badge/Codegeist%202026-Apps%20for%20Business%20Teams-ff2f00" alt="Codegeist 2026: Apps for Business Teams"></p>

<p align="center"><b>Check campaign links on a Jira work item before launch.</b> · <i>Semak pautan kempen pada work item Jira sebelum pelancaran.</i><br>
<a href="https://youtu.be/pxm0ZPPHPS0"><b>▶︎ video demo, 150 s</b></a> · <a href="https://linkproof.sasateguh.com">demo hidup</a> · <a href="https://linkproof.sasateguh.com/demo/">halaman demo</a> · <a href="docs/JUDGES.md">panduan juri (EN)</a> · <a href="docs/deck.pdf">slaid</a> · <a href="README.md">English</a><br>
Dibina di Malaysia oleh <a href="https://aimanmalib.com">Aiman Malib</a> · <a href="https://sasateguh.com">Sasa Teguh</a></p>


Atas 19 halaman awam hidup milik kami, Linkproof menanda 10 yang gagal sekurang-kurangnya satu semakan; yang paling lambat dijawab dalam 2.1 s.

<p align="center"><img src="docs/readme/project-page.png" width="860" alt="Halaman projek Linkproof: setiap work item yang ada pautan kempen dan keputusan terakhir setiap pautan"></p>

Linkproof ialah app Jira untuk pasukan pemasaran, dibina untuk **Codegeist 2026** (kategori Apps for Business Teams). Tampal pautan
kempen pada work item pelancaran, dan Linkproof menunjukkan kad pratonton yang orang akan nampak, kemudian menangkap apa sahaja yang
merosakkannya secara senyap.

## Mula pantas untuk juri

**Juri:** ikut [`docs/JUDGES.md`](docs/JUDGES.md) (kira-kira 10 minit). Buka pautan pasang di halaman hantaran, pilih tapak Jira
anda, buka satu tugasan, klik **Linkproof** di bawah tajuk dan klik **Load sample**. Lima halaman demo fiksyen, satu untuk setiap
jenis masalah, disemak serentak; panduan itu menyenaraikan angka yang patut anda lihat.

Halaman demo terbuka kepada umum: [linkproof.sasateguh.com/demo/](https://linkproof.sasateguh.com/demo/).

## Masalahnya

Kempen dilancarkan, dan pautan yang orang tampal dalam sembang tidak menunjukkan gambar; atau halaman pendaratan masih bertanda
`noindex` dari pementasan; atau robots.txt menghalau bot pratonton; atau salah taip dalam `utm_source` menghantar setiap klik ke
laporan yang salah. Tiada siapa nampak sebelum pelancaran kerana tiada siapa membuka halaman itu seperti bot pratonton. Orang yang
mendapat tahu biasanya orang yang menyiarkan pautan itu, selepas ia sudah tersebar.

## Apa yang Linkproof buat

Linkproof mengambil setiap pautan seperti bot pratonton dan menjalankan tujuh semakan, semuanya di dalam Jira pada work item tempat
pelancaran dirancang. Ia melukis kad pratonton dari tag halaman itu sendiri dalam tiga gaya generik (sembang, profesional, suapan
sosial), memberi setiap semakan yang gagal satu sebab dan satu pembaikan, dan menukar kegagalan menjadi sub-tugasan yang anda sahkan
dahulu. Work item membawa satu status (**Ready to launch** atau **Fix before launch**), dan halaman projek menyenaraikan setiap pautan
dengan keputusan terakhirnya.

<p align="center"><img src="docs/readme/panel-robots.png" width="420" alt="Panel Linkproof pada work item: kad pratonton dan tujuh semakan, robots.txt menyekat bot pratonton"> <img src="docs/readme/panel-dark.png" width="300" alt="Panel Linkproof dalam tema gelap: kad suapan sosial, semua semakan lulus"></p>

**Bukankah ini penyemak laman?** Penyemak laman mengaudit seluruh laman untuk carian. Linkproof menjawab satu soalan untuk satu
pelancaran: adakah pautan ini kelihatan betul bila orang berkongsinya, dan adakah kliknya masuk ke laporan yang betul? Ia membaca
robots.txt secara berasingan untuk setiap bot pratonton dengan peraturan padanan terpanjang RFC 9309, menyemak bahawa imej kad
dimuat dengan jenis, saiz dan dimensi yang boleh dipaparkan pratonton, dan menyemak kunci UTM terhadap kempen pada work item.
Jawapannya kekal pada work item: pautan yang gagal boleh menahan peralihan pelancaran melalui pengesah aliran kerja, setiap
kegagalan menjadi tugasan pembaikan yang membawa anda kembali untuk menyemak semula, dan ejen mendapat semakan yang sama melalui
alat MCP `check_link`.

## Ciri

| Semakan | Apa yang ditangkap |
|---|---|
| Page status and redirects | Halaman ralat, tamat masa, rantai ubah hala melebihi had, pautan `http`, jawapan yang bukan halaman web |
| Preview title and description | `og:title` / `og:description` tiada atau terlalu panjang (jatuh balik ke `<title>` dan meta description) |
| Preview image | Tiada `og:image`, imej yang tidak dimuat, terlalu kecil, terlalu berat atau jenis yang kad tidak boleh tunjuk |
| Card type | `twitter:card` tiada atau tidak dikenali |
| Search indexing | `noindex` atau `none` dalam tag meta robots halaman atau dalam pengepala `X-Robots-Tag` |
| robots.txt and preview bots | Peraturan robots.txt (RFC 9309) yang menyekat bot pratonton dari laluan ini |
| UTM tags | `utm_source`, `utm_medium` atau `utm_campaign` tiada, nilai kosong, salah taip seperti `utm_sorce` |

Setiap ambang dan senarai (had masa, saiz badan, had ubah hala, nama bot pratonton, kunci UTM) ada dalam
[`config/checks.json`](config/checks.json); kod membacanya dan tidak menyimpan nilai. [`docs/CHECKS.md`](docs/CHECKS.md) dijana
dari fail itu.

Juga dalam app:

- **Tugasan pembaikan:** satu sub-tugasan untuk setiap semakan yang gagal, disenaraikan dahulu dan dicipta hanya selepas anda
  sahkan; meminta lagi tidak mencipta pendua.
- **Halaman projek:** setiap work item yang ada pautan kempen, satu baris setiap pautan, boleh ditapis ikut gagal, amaran, belum
  disemak atau lulus.
- **Pengesah aliran kerja:** *Linkproof: no failing campaign links* boleh menahan peralihan pelancaran selagi ada pautan gagal
  (perlu pentadbir Jira; ia membaca keputusan tersimpan dan tidak menjalankan semakan sendiri).
- **Ejen Rovo dan alat MCP:** tanya ejen *Is this link ready to share?* atau work item mana yang belum sedia; semakan yang sama
  dibuka kepada ejen lain sebagai alat `check_link` melalui modul `rovo:mcp`, diterangkan dalam [`skill.md`](skill.md). Pilihan:
  panel tidak memerlukan Rovo.
- **Bahasa Inggeris dan Bahasa Melayu** dalam panel, halaman projek dan laman; tema Jira cerah dan gelap.

## Jalankan dari sumber

Perlu Node 22 dan Forge CLI (devDependency di sini).

```bash
git clone https://github.com/aimanmalib/linkproof.git && cd linkproof
npm ci
npm run bina                      # esbuild: resolver ke dist/, Custom UI ke static/*/build
npx forge register "Linkproof"    # sekali, dalam Developer Space anda sendiri
npx forge deploy -e development
npx forge install -e development  # pilih tapak Jira anda
```

Enjin semakan juga berjalan tanpa Forge: `npx vitest run tests/engine-demo.test.ts` menjalankannya atas lima halaman demo dan
membandingkan hasilnya dengan fail emas dalam `tests/golden/`.

## Cara ia dibina

- `engine/` ialah TypeScript biasa tanpa import Forge. Pengambil HTTP disuntik, jadi enjin yang sama berjalan dalam resolver Forge,
  dalam ujian dan dalam penyemak laman.
- `src/` memegang resolver Forge (panel, halaman projek, tindakan Rovo, alat MCP, pengesah); `static/` memegang Custom UI yang
  dibina dengan esbuild. Warna datang dari token reka bentuk Jira, jadi panel mengikut tema cerah atau gelap tapak.
- Keputusan tersimpan dalam storan Forge di tapak pelanggan. Linkproof tidak menghantarnya ke tempat lain: tiada analitik dan
  tiada servis pihak ketiga.
- Sumber had platform ada dalam [`docs/SOURCES.md`](docs/SOURCES.md).

## Kriteria juri: di mana melihatnya

| Kriteria | Di mana melihatnya |
|---|---|
| Technological Implementation | Tujuh semakan atas HTTP sebenar dengan pengawal dan had (`engine/`), padanan robots.txt ikut RFC 9309, tugasan pembaikan tanpa pendua, pengesah aliran kerja, ejen Rovo dan alat MCP; ujian di bawah |
| Design | Panel dalam tema Jira cerah dan gelap, tiga gaya kad, halaman projek |
| Potential Impact | Halaman sebenar: 10 daripada 19 halaman hidup milik kami gagal satu semakan ([`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) «Real pages»); halaman utama tapak awam popular: 177 daripada 384 gagal satu semakan («Public pages») |
| Innovation/Idea | Semakan pelancaran duduk pada work item tempat pelancaran dirancang, dan kegagalan menjadi kerja dalam projek yang sama |
| Presentation | [Video demo](https://youtu.be/pxm0ZPPHPS0) (150 s, juga di halaman hantaran), [slaid](docs/deck.pdf), [`docs/JUDGES.md`](docs/JUDGES.md) |

## Ujian dan keputusan

- `bash scripts/gerbang-ujian.sh` ialah gerbang penuh: `npm ci`, `tsc --noEmit`, vitest, semakan kunci i18n, semakan manifest, dan
  binaan laman dengan ujian hujung-ke-hujung Playwright dalam WebKit dan Chromium. Ia berjalan dalam CI
  (`.depot/workflows/gerbang.yml`) sebelum setiap keluaran app atau laman.
- Ujian unit enjin: `npx vitest run tests/engine-*.test.ts` (108 ujian dalam 10 fail lulus pada 12 Dis 2026).
- Fail emas: setiap satu daripada lima halaman demo ada keputusan dijangka dalam `tests/golden/`; `docs/JUDGES.md` «Numbers you
  should see» dijana daripadanya, dan salinan basi menggagalkan ujian.
- Halaman sebenar: [`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) «Real pages» dijana `node scripts/korpus.mjs --run --write` dari
  19 halaman awam hidup milik kami; masa median setiap pautan 0.5 s, paling lambat 2.1 s berbanding had 10 s. Keputusan mentah
  dalam `docs/bukti/korpus/`.

## Had

- Linkproof membaca HTML yang dihantar pelayan. Ia tidak menjalankan skrip halaman, jadi tag yang hanya muncul selepas JavaScript
  berjalan dilaporkan sebagai tiada.
- Hanya pautan `http` dan `https`. Alamat IP literal, `localhost` dan nama hos dalaman ditolak.
- Kad pratonton dilukis dari tag halaman dalam tiga gaya generik. Ia hampir dengan apa yang app sembang dan sosial tunjukkan,
  bukan salinan mana-mana satu; setiap app ada cara memotong dan cache sendiri.
- Ambang seperti had masa 10 s dan saiz imej besar 1200 × 630 ialah nilai lalai, dilabel begitu dalam
  [`docs/CHECKS.md`](docs/CHECKS.md), dan boleh diubah dalam `config/checks.json`.
- Cache bot pratonton sendiri boleh mengekalkan kad lama selepas halaman dibaiki. Linkproof menyemak halaman sekarang; ia tidak
  boleh mengosongkan cache servis lain.
- Jawapan Rovo bergantung pada tapak yang ada Rovo. Tanpanya, panel, halaman projek, tugasan pembaikan dan pengesah berfungsi sama.

## Dokumentasi

| Fail | Isi |
|---|---|
| [`docs/JUDGES.md`](docs/JUDGES.md) | Panduan langkah demi langkah untuk juri dengan angka dijangka (EN) |
| [`docs/CHECKS.md`](docs/CHECKS.md) | Setiap semakan, ambang dan mesej (dijana) |
| [`docs/TEST-RESULTS.md`](docs/TEST-RESULTS.md) | Pemasangan, pautan demo atas dua tapak, halaman sebenar |
| [`skill.md`](skill.md) | Alat MCP untuk ejen lain |
| [`SECURITY.md`](SECURITY.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`CHANGELOG`](docs/CHANGELOG.md) | Fail projek (EN) |

## Lesen

[MIT](LICENSE). Halaman demo memakai jenama fiksyen.
