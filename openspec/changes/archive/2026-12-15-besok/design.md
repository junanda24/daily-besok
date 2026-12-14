# Design: besok

## Stack
JavaScript ESM murni, zero dependency, Node >= 18 (juga jalan di browser).
Types ditulis tangan di `index.d.ts`. Test `node:test` bawaan.
CLI di `bin/besok.js`.

## Arsitektur (ARCHITECTURE.md)
Library fungsi murni — tidak ada UI, backend, maupun state persisten,
jadi lima keranjang state dan layering backend tidak berlaku; yang berlaku:
modul per tanggung jawab, tanpa import melingkar, tanpa god file.

- `src/zona.js` — offset WIB/WITA/WIT + konversi instant ↔ wall-clock.
- `src/angka.js` — parser angka kata Indonesia (satu..sembilan ratus ...).
- `src/parse.js` — grammar ungkapan waktu → hasil parse.
- `src/format.js` — formatRelatif, formatTanggal, semuaZona.
- `src/index.js` — re-export publik saja.

## Keputusan kunci
- **Wall-clock trick**: Indonesia tanpa DST, offset tetap. Instant digeser
  sebesar offset zona lalu dibaca dengan getter UTC; hasil parse dibangun
  sebagai wall-clock lalu digeser balik. Deterministik di mesin zona apa pun.
- **Jam default 09.00** untuk ungkapan tanggal tanpa jam (kasus pengingat).
- **Bagian hari**: subuh 05.00, pagi 08.00, siang 12.00, sore 16.00,
  petang/magrib 18.00, malam 20.00, tengah malam 00.00.
- **Opsi maju (default true)**: jam saja yang sudah lewat = besok;
  "17 Agustus" yang sudah lewat = tahun depan. Matikan untuk tafsir harfiah.
- **Null, bukan tebakan**: teks tanpa waktu → null.
- Grammar berbasis pola berurutan (tanggal eksplisit → durasi relatif →
  kata hari/periode/weekday → jam), bukan NLP/ML. Batasnya didokumentasikan
  di README.
