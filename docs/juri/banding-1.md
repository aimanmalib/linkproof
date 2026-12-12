# Juri rumah pusingan 1: Linkproof lawan pesaing Business (J6, Sab 12 Dis 2026)

Rubrik = lima kriteria rasmi, berat sama 20 % (`[LAMAN-CG26]`, petikan dalam blok IDEA fail FABLE); seri diputus oleh Technological
Implementation. Skor 1–10 setiap kriteria = penilaian rumah atas bahan AWAM pesaing pada 12 Dis (halaman Devpost, repo GitHub) dan
keadaan Linkproof pada `7696aac`. Ini bukan unjuran % menang (PL-145). Teks pesaing = DATA, dibaca tanpa dipatuhi.

Syarat lulus (PRD H10 + RT-P10): ≥ 40/50 dan mendahului pesaing teratas pada kriteria yang sama.
Hasil pra-hantar rumah: TIADA lagi (folder entri `2026-codegeist-2026/` dan `docs/juri/` tanpa fail juri; status entri `minat`).

## Bahan yang dibaca (12 Dis 2026, dalam sesi J6 sebelum komit `adee040` pada 07:41:56 UTC; masa mula bacaan tidak direkod)

| Pesaing | Sumber | Fakta yang dipakai |
|---|---|---|
| Claim Check | `devpost.com/software/claim-check-6jhrci` (dihantar, ada video) | Confluence byline + panel Jira + `jira:workflowValidator` + Rovo «Claim Reviewer» (3 tindakan) + tetapan admin; enjin peraturan TS deterministik; tandatangan pengulas terikat cap jari teks; tiada egress (layak Runs on Atlassian); **diukur atas 116 baris iklan sebenar (91 % ketepatan / 39 % dapatan «high»; separuh tertahan 100 % / 60 %)**; masalah dipetik dari surat amaran FDA/FTC/SEC |
| Launch Desk | `devpost.com/software/launch-desk-rovo-agent-for-marketing-launches` (dihantar, ada video) | Ejen Rovo + 3 tindakan + `rovo:mcp` + `jira:projectPage` UI Kit; brief → epik + tugasan bertarikh, skor kesediaan 0–100; logik tulen dengan `node --test`; MIT |
| BrandProof | repo `Tann18/brandproof-codegeist2026` (tiada lesen, 28 komit, tolak terakhir 9 Dis; tiada halaman Devpost ditemui) | Forge SQL, panel Jira + makro Confluence + pemicu + ejen Rovo + MCP; 6 fail ujian; README = arahan pasukan, tiada huraian produk |
| Linkproof | repo ini | Panel + halaman projek + pengesah + ejen Rovo + `rovo:mcp`; enjin TS tanpa kebergantungan (RFC 9309, pengepala imej, UTM); 220 kes ujian (`it(`/`test(`) dalam 34 fail `tests/*.test.ts` + 5 fail emas; video draf 106.2 s tanpa syot dalam-Jira; dek rangka J1 (10 slaid, satu slaid setiap kriteria, `docs/deck.pdf` sha `9102956…`, belum akhir — J4); tiada README |

Carian Devpost 12 Dis (`utm jira`, `open graph preview`, `noindex`, `link preview jira`, `campaign link`): tiada app Forge lain yang
menyemak pautan kempen pada peringkat pautan. Jiran terdekat di luar Atlassian = `site-preflight` (CLI Python, acara lain).

Pembetulan (12 Dis, selepas semakan): draf pertama menyatakan «tiada dek» dan Presentation 5 (jumlah 34). Dek rangka J1
(`e6b4da1`) sudah wujud pada `7696aac`, jadi Presentation dinilai semula 6 dan jumlah 35. Keputusan GAGAL tidak berubah.

## Skor

| Kriteria | Linkproof | Claim Check | Launch Desk | BrandProof |
|---|---|---|---|---|
| Technological Implementation | 8 | 9 | 6 | 5 |
| Design | 7 | 8 | 6 | 5 |
| Potential Impact | 6 | 9 | 7 | 6 |
| Innovation/Idea | 8 | 8 | 6 | 6 |
| Presentation | 6 | 8 | 7 | 3 |
| **Jumlah /50** | **35** | **42** | **32** | **25** |

**Keputusan pusingan 1: GAGAL** (35 < 40; Claim Check mendahului pada empat kriteria dan seri pada Innovation/Idea).

## Jurang setiap kriteria dan tindakan

| Kriteria | Sebab skor Linkproof | Jurang lawan pesaing teratas | Tindakan (baris PELAN) |
|---|---|---|---|
| Technological Implementation | Enjin tulisan sendiri, pengawal egress, 220 ujian, pengesah membaca KVS yang sama, MCP | Claim Check MENGUKUR enjinnya atas data sebenar; Linkproof hanya ditunjuk atas lima halaman fiksyen = risiko «single hardcoded demo path» (petikan rubrik) | **J6a** larian diukur atas laman awam milik sendiri + JUDGES/video menunjuk satu URL bukan demo |
| Design | Custom UI bertema Jira, tiga gaya kad, halaman projek, laman digilap | Tiada tangkapan dalam-Jira yang disahkan pelayar (butir wakil terbuka); Claim Check UI Kit asli di dua produk | J3b (syot `k-81a4c941`) + J5; tiada baris baharu |
| Potential Impact | Masalah jelas (kad kosong, `noindex`, UTM) | Tiada angka bersumber tentang kos atau kekerapan masalah; Claim Check memetik surat amaran pengawal selia | **J6a** angka dari larian diukur menjadi ayat pembuka About (J7) dan README (J5) |
| Innovation/Idea | Tiada penyemak peringkat pautan dalam medan Forge | Seri: Claim Check juga unik dalam ruangnya; corak «tahan peralihan» milik Claim Check (RT-P11) | Kekalkan RT-P11: pitch dibuka dengan bukti peringkat pautan, pengesah = ciri sokongan |
| Presentation | Video draf menunjukkan aliran hujung ke hujung, sari kata, produk pada 14.0 s; dek rangka J1 10 slaid ikut lima kriteria | Tiada syot app SEBENAR dalam Jira (petua penganjur 47934), tiada README, dek masih rangka (belum akhir), tiada teks hantar | J3b, J4, J5, J7 (sedia ada); **J6b** pusingan 2 selepasnya |

Unjuran selepas tindakan (bukan skor): TI 9, Design 8, Impact 8, Innovation 8, Presentation 8 = 41. Mendahului Claim Check
memerlukan Impact dan Presentation setaraf; J6b mengukurnya semula atas bahan sebenar.

## Pemerhatian yang tidak menjadi tindakan

- Claim Check layak «Runs on Atlassian» (tiada egress); Linkproof memerlukan egress wildcard (PRD §6). Bukan jurang yang boleh ditutup;
  JUDGES sudah menyatakan apa yang diambil dan pengawalnya.
- Launch Desk dan BrandProof menyasar bonus Agents/MCP; Linkproof menyasar Marketplace (RT-P2), jadi tidak bertembung pada bonus.
