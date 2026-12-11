# REKA — taklimat rupa Linkproof (laman `site/`)

Taklimat ini mengikat setiap fail UI laman. Panel Jira (`static/**`) TIDAK memakai taklimat ini: ia memakai token tema Jira (D17).
Arah: citarasa pemilik (`~/hackathon/data/citarasa.json`, token dalam `site/design/tokens.json`). Tahap: **digilap**.

## Dunia

Linkproof hidup pada saat **sebelum pautan dikongsi**: kad pratonton yang orang akan nampak dalam sembang, dan tanda yang
menunjukkan sama ada ia akan pecah. Objek wira = **kad pratonton sebenar** (tag dari halaman demo yang hidup di laman ini),
dalam bingkai telefon, dengan semakan yang «dicop» padanya satu demi satu. Itu satu-satunya saat gerak yang dikarang.

- Bukan papan operasi, bukan grid kad seragam. Halaman dibaca seperti satu helaian pelancaran: tajuk besar, objek, empat bahagian.
- Mono (`Geist Mono`) HANYA untuk data sebenar: URL, nama tag, pengepala HTTP, kunci UTM. Bukan hiasan «teknikal».
- Aksen `#ff2f00` maksimum dua tempat setiap skrin: tanda jenama dan cop «fail». Lulus = dakwat (`--foreground`), bukan hijau.

## Token (dari `design/tokens.json`, jangan tulis nilai mentah dalam kod)

| Peranan | Nilai |
|---|---|
| Latar / teks (cerah) | `#fffcf6` / `#181818` |
| Aksen / aksen lembut | `#ff2f00` / `#ffdfd4` |
| Sempadan | `#e3e1db` |
| Paparan / data | Figtree / Geist Mono |
| Skala | h1 53→96 px, h2 26→35 px, h3 22 px, badan 16→17.6 px |
| Jarak | unit 8 px, bahagian 65 px, kandungan maks 1280 px |

## Tanda jenama

`app/icon.svg` dijana `scripts/tokens.mjs`: **sudut kad pratonton dengan satu titik semakan** — segi empat bulat (kad) dengan jalur
imej di atas, dan bulatan aksen bertindih di bucu (cop). Sama untuk favicon dan kepala; tiada logo pihak ketiga.

## Halaman menunggu (`/` sebelum `site.publicAt`)

```
[tanda Linkproof]                                  [EN|BM]
H1 besar, dua baris, kiri: «Check every campaign link before it ships.»
lead satu ayat · tarikh pelancaran (mono)
┌ telefon: kad pratonton /demo/good (tag sebenar) ┐   senarai lima halaman demo, setiap satu
│ cop semakan muncul satu-satu (transform/opacity)│   = nama + cacat sengaja + pautan
└─────────────────────────────────────────────────┘
h2 Launching 22 December · h2 Built on Atlassian Forge · h2 Who it is for · h2 Source and licence
```
- Rata kiri. Bahagian dipisah garis `--border` dan jarak `--space-section`, bukan kad.
- Kad pratonton = SATU kad rata (sempadan sahaja) di dalam bingkai telefon; tiada kad dalam kad lain.
- Tiada eyebrow huruf besar, tiada nombor 01/02, tiada gradien, tiada `backdrop-filter`/`filter: blur`.
- `prefers-reduced-motion`: cop tampil serta-merta.

## Halaman demo (`/demo/*`)

Fixture ujian, BUKAN sebahagian identiti Linkproof: kempen fiksyen «Marrowby Kites — Winter Flight», HTML statik dengan CSS
sebaris, EN sahaja (D20). Rupa kemas tetapi sederhana supaya tangkapan juri tidak mengelirukan dengan produk.

## Lantai (disemak sebelum komit)

WebKit iPhone 13 + 320 px: `scrollWidth <= clientWidth`, sasaran sentuh ≥ 44 px, konsol bersih. Kontras badan ≥ 4.5:1.
