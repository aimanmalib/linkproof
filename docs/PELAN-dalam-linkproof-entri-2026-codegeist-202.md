# PELAN — slaid «What's next» dalam dek juri Linkproof (perancang #8241, 16 Dis 2026)

**Matlamat (bahasa pemilik):** dek juri `docs/deck.pdf` gagal semakan bahan hantar D2 kerana enjin dek kini mewajibkan slaid
«What's next» (dek-studio P4, sejak 14 Dis). Tambah satu slaid itu, kekalkan dek ≤ 12 slaid, jana semula, komit, push. Kegagalan ini
menyumbang kepada merahnya gerbang Cutoff (#7190) kerana gerbang itu menyemak bahan hantar seluruh entri. Entri tutup **Rab 23 Dis 2026 04:00 MYT**.

## ⭐ MULA DI SINI — keadaan
*(Pembina: GANTI blok ini setiap potongan, jangan tambah blok bertarikh.)*

- 16 Dis 2026 01:46 UTC (perancang): `cd ~/hackathon && python3 semak_hantar.py 2026-codegeist-2026 --repo ~/linkproof` memberi
  **GAGAL 1 · AMARAN 8 · LANGKAU 4 · LULUS 94**. Satu-satunya GAGAL: `dek:pakej semak ~/linkproof/docs/deck.pdf — D2: seterusnya: dek tiada
  slaid «What's next» (>= 3 langkah {nama, buka})`. Lapan AMARAN itu di luar skop.
- Dek kini **12 slaid = had** (`profil.json hantar.semak.dek_slaid_maks` 12; `tests/deck.test.ts` «at most 12 slides»). Jadi slaid
  baharu **MENGGANTI** slaid terakhir «Who it is for» (Potential Impact). Kriteria itu masih diliputi «The problem» dan «Measured on
  real pages», dan isinya bertindih dengan kedua-duanya.
- Kandungan slaid **sudah diuji perancang** atas salinan `git archive HEAD` (fa106f6): enjin `pakej dek` → 12 slaid, 459 KB;
  `semak.py` **LULUS** (nombor 10/0 hilang, gaya 0, `seterusnya: ada`, pautan 200). Kawalan: repo sebenar → `seterusnya: TIADA`.
  `npx vitest run tests/deck.test.ts tests/submission.test.ts` = **15/15 lulus**. Kedua-belas slaid dilihat sebagai imej: tiada
  limpahan. Rupa = enjin studio terkini (`versi 855a7dd15cd9`, `rupa studio`). Jana semula menukar rupa SEMUA slaid berbanding sha
  `90de383d` (enjin c404d447 12 Dis), dan itu dijangka.
- Teks slaid tepat = `~/ops/autopilot/projek/linkproof-dek-seterusnya/slaid-seterusnya.json`. Tiga `langkah` = tiga butir
  `docs/SUBMISSION.md` «## What's next» (benar, sudah dalam teks hantar). Lajur `had` = dua butir «## Limits». Tiada digit, jadi
  semakan nombor sumber tidak tersentuh.
- **Salinan dek di laman: TIADA sekarang.** `site/public/deck.pdf` tidak wujud dan `site/kit.config.json slides` = `""`. Salinan itu
  ialah baris J4s PELAN utama (selepas suis Sel 22 Dis 04:00 MYT; ia menyalin `docs/deck.pdf` pada masa itu, jadi dek baharu ikut
  sendiri). **Jangan deploy laman dalam projek ini.**
- Potongan seterusnya: **P1**.

## Skop
- `deck/kandungan.json`: slaid terakhir «Who it is for» → slaid `jenis: seterusnya` (teks dari `slaid-seterusnya.json`).
- Jana semula: `python3 -P -E ~/hackathon/pakej dek ~/linkproof` → `deck/index.html`, `deck/meta.json`, `deck/JANA.json`, `docs/deck.pdf`.
- `tests/deck.test.ts`: kunci slaid «What's next» (lihat P1).
- Rekod: `NEXT.md`, `docs/02-DECISIONS.md` (D70), PELAN ini.

## Bukan skop
- Lapan AMARAN `semak_hantar` lain (P10 video kepala README = J5p; P15/P22/P29/P33/P40; `teks`, `angka` entri).
- Deploy laman / salinan dek di laman (J4s PELAN utama). Video, README, SUBMISSION, Forge.
- Dek Cutoff / Sunclaim (repo lain; dek Cutoff sudah ada slaid `seterusnya`).
- Enjin `~/hackathon/pakej` (jangan sunting; ia milik projek hackathon).

## Kemajuan
| # | Potongan | Siapa | Bila | Bukti SIAP | Sumber | Status |
|---|---|---|---|---|---|---|
| P1 | [hos] **Slaid «What's next» + jana semula + kunci ujian.** (a) Dalam `deck/kandungan.json` ganti slaid terakhir (`tajuk` «Who it is for») dengan objek dalam `~/ops/autopilot/projek/linkproof-dek-seterusnya/slaid-seterusnya.json` (salin tepat; `_nota` fail boleh menyebut «What's next (dek-studio P4) replaced Who it is for»). (b) `python3 -P -E ~/hackathon/pakej dek ~/linkproof`. (c) `cd ~/hackathon && python3 -E -P pakej/dek/semak.py ~/linkproof ~/linkproof/docs/JUDGES.md` → LULUS. (d) `tests/deck.test.ts`: ujian baharu «What's next slide»: tepat satu slaid `jenis === "seterusnya"`, `tajuk === "What's next"`, kriteria dalam senarai rasmi, `langkah.length >= 3`, setiap langkah ada `nama` + `buka`, dan setiap `nama` muncul (tanpa kira huruf besar) dalam bahagian `## What's next` `docs/SUBMISSION.md` dengan bilangan butir bahagian itu = bilangan langkah. Sabotaj sekali dalam salinan sementara: buang satu langkah → MERAH. Kemas komen kepala fail. (e) Lihat SETIAP halaman `docs/deck.pdf` sebagai imej (pymupdf `get_pixmap`, simpan PNG ke folder bukti autopilot / tmp, bukan repo); tiada teks terpotong/limpah. (f) Ujian repo: `. ~/.nvm/nvm.sh; nvm use 22; npx vitest run tests/deck.test.ts tests/submission.test.ts` hijau (suite penuh = gerbang Depot). (g) `NEXT.md` (baris J4 / sha dek), D70 dalam `docs/02-DECISIONS.md`. Komit `deck/` + `docs/deck.pdf` + ujian + rekod; push origin. | agen | segera (≤ Kha 17 Dis) | `semak_hantar.py 2026-codegeist-2026 --repo ~/linkproof` tiada baris `GAGAL … dek` (petik kiraan dalam D70); `deck/JANA.json` `slaid` 12, sha PDF = fail; 12 PNG dilihat (sebut dalam D70); vitest sasaran hijau + sabotaj merah; `git log origin/main` mengandungi komit | ayat kerja #8241 · `pakej.json dek.seterusnya` | ⬜ |

## Perlu pemilik
Tiada. Teks slaid diambil dari `docs/SUBMISSION.md` yang sudah ada; tiada teks awam baharu, tiada akaun, tiada wang.

## Rujukan
Pindaan kecil (1 potongan) pada projek sedia ada → dikecualikan daripada syarat sumber luar (`rancang_rujukan`).
| Sumber | lesen · ★ · tolakan | APA DIAMBIL | keputusan |
|---|---|---|---|
| `~/cutoff/deck/kandungan.json` slaid `seterusnya` (entri sama) | dalaman | bentuk `langkah` + `had_tajuk`/`had` | guna terus (bentuk) |
| `~/hackathon/data/pakej.json` `dek.seterusnya` (`langkah_min` 3, `wajib` true) + `pakej/dek/jenis.py` `_sah_seterusnya` | dalaman | syarat slaid | ikut |

**Keputusan sedia ada:** `keputusan cari dek seterusnya` → `hackathon:PELAN-dalam-hackathon-enjin-dek-berpusat-pakej#§1` (slaid
«What's next» wajib, kerja #7796) — DIIKUT. Linkproof D62 (dek akhir 12 slaid, satu slaid bonus, tiada `lead`) — DIIKUT. Ganti slaid
terakhir menyimpang daripada senarai slaid D62 sahaja, bukan daripada peraturannya; D70 merekodnya.

## Undur
`git revert <komit P1>` + push (dek kembali ke sha `90de383d`, tetapi D2 GAGAL semula). Tiada deploy, jadi tiada undur hidup.
