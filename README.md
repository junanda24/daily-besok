# besok

Parser waktu bahasa manusia Indonesia. Orang Indonesia tidak bilang
"2026-12-16T09:00", mereka bilang "besok pagi jam 9". Package ini yang
menerjemahkannya jadi `Date`.

```js
import { parseWaktu, cariWaktu, formatTanggal, formatRelatif } from 'besok';

parseWaktu('besok pagi jam 9');
// { tanggal: Date, iso: '...', zona: 'WIB' }

parseWaktu('jam setengah sembilan');
// 08.30 — konvensi Indonesia, bukan 09.30

cariWaktu('ingatkan aku senin depan jam 10 WITA buat meeting');
// ketemu di dalam kalimat bebas

formatTanggal(new Date());
// 'Selasa, 15 Desember 2026 pukul 05.00 WIB'

formatRelatif(new Date(Date.now() + 3 * 86400000));
// '3 hari lagi'
```

## Kenapa dibuat

Library tanggal Indonesia yang sudah ada bisa *memformat* (Date jadi teks).
Tidak ada yang bisa *membaca* ungkapan waktu sehari-hari, padahal itu yang
dibutuhkan bot WhatsApp, aplikasi pengingat, dan asisten chat: user mengetik
"besok pagi jam 9", aplikasi harus paham. Detail lokalnya yang jadi inti:
"setengah sembilan" berarti 08.30, ada kata "lusa" dan "kemarin lusa",
"jam 9 malam" berarti 21.00, angka ditulis kata ("tiga hari lagi"), dan
Indonesia punya tiga zona waktu.

## Install

Belum dipublish ke npm registry. Install langsung dari GitHub:

```bash
npm i github:junanda24/daily-besok
```

Zero dependency. Node >= 18, jalan juga di browser (ESM). Types TypeScript
sudah termasuk.

## Yang bisa diparse

| Kategori | Contoh | Hasil |
|---|---|---|
| Kata hari | `hari ini`, `besok`, `lusa`, `kemarin`, `kemarin lusa` | geser hari, jam default 09.00 |
| Bagian hari | `besok pagi`, `nanti malam`, `besok subuh` | pagi 08.00, siang 12.00, sore 16.00, petang 18.00, malam 20.00, subuh 05.00 |
| Jam | `jam 9`, `pukul 19.30`, `19:30`, `jam sembilan malam` | 09.00, 19.30, 19.30, 21.00 |
| Jam lisan | `jam setengah sembilan`, `jam sembilan kurang seperempat`, `jam 9 lebih 10` | 08.30, 08.45, 09.10 |
| Durasi relatif | `3 hari lagi`, `tiga hari lagi`, `2 jam yang lalu`, `setengah jam lagi`, `sejam lagi`, `dalam 2 jam` | geser dari sekarang |
| Weekday | `senin depan`, `senin lalu`, `jumat`, `hari minggu` | kemunculan berikutnya/terakhir |
| Periode | `minggu depan`, `bulan depan`, `akhir bulan ini`, `awal bulan depan`, `akhir pekan ini` | |
| Tanggal eksplisit | `17 Agustus 2027`, `17/8/2027`, `2027-08-17`, `tanggal 20` | |
| Zona | `besok pukul 10 WITA`, `besok pukul 10 WIT` | zona di teks menang atas opsi |
| Kombinasi | `besok malam jam 9`, `2 minggu lagi jam 8 pagi`, `akhir bulan ini jam 5 sore` | |

Angka kata didukung sampai ratusan: `dua belas hari lagi`,
`dua puluh lima menit lagi`, `tiga ratus hari lagi`.

## API

### `parseWaktu(teks, opsi?)`

Mode ketat: seluruh teks harus ungkapan waktu. Mengembalikan
`{ tanggal: Date, iso: string, zona: 'WIB' | 'WITA' | 'WIT' }` atau `null`
bila tidak paham. Tidak menebak.

Opsi:

- `sekarang: Date` — acuan "sekarang" (default waktu pemanggilan).
  Berguna untuk test.
- `zona: 'WIB' | 'WITA' | 'WIT'` — zona tafsir bila teks tidak menyebut
  zona (default `'WIB'`).
- `maju: boolean` (default `true`) — ungkapan yang sudah lewat digeser ke
  kemunculan berikutnya: "jam 9 pagi" yang sudah lewat berarti besok,
  "17 Agustus" yang sudah lewat berarti tahun depan, "tanggal 10" yang
  sudah lewat berarti bulan depan. Set `false` untuk tafsir harfiah.

### `cariWaktu(teks, opsi?)`

Mode longgar: cari ungkapan waktu di dalam kalimat bebas.

```js
cariWaktu('ingatkan aku besok pagi jam 9 buat bayar kos');
```

### `formatTanggal(tanggal, opsi?)`

`'Rabu, 16 Desember 2026 pukul 09.00 WIB'`. Opsi: `zona`, `denganHari`,
`denganJam`.

### `formatRelatif(tanggal, sekarang?)`

`'baru saja'`, `'5 menit yang lalu'`, `'3 jam lagi'`, `'kemarin'`, `'besok'`,
`'2 minggu yang lalu'`, `'3 bulan lagi'`, `'1 tahun yang lalu'`.

### `formatJam(tanggal, zona?)` dan `semuaZona(tanggal)`

```js
semuaZona(new Date('2026-12-16T02:00:00Z'));
// { WIB: '09.00', WITA: '10.00', WIT: '11.00' }
```

### `ZONA`

`{ WIB: 7, WITA: 8, WIT: 9 }` — offset jam dari UTC.

## CLI

```bash
npx besok "besok pagi jam 9"
# Rabu, 16 Desember 2026 pukul 09.00 WIB
# ISO     : 2026-12-16T02:00:00.000Z
# Relatif : besok
# Zona    : 09.00 WIB · 10.00 WITA · 11.00 WIT

npx besok "jam setengah sembilan malam" --json
npx besok "lusa" --zona WIT
```

## Keputusan dan batas

- Jam default 09.00 untuk ungkapan tanggal tanpa jam, karena kasus utama
  package ini pengingat. "Besok" saja berarti besok jam 9 pagi.
- Bagian hari tanpa angka jam dipatok: subuh 05.00, pagi 08.00, siang
  12.00, sore 16.00, petang/magrib 18.00, malam 20.00.
- "Minggu" polos tidak diparse (ambigu: hari Minggu atau pekan). Tulis
  "hari minggu", "minggu depan", atau "akhir pekan ini".
- Grammar berbasis pola, bukan NLP. Ungkapan di luar tabel di atas
  mengembalikan `null`, bukan tebakan yang salah diam-diam.
- Indonesia tidak punya DST, jadi offset zona tetap dan hasilnya
  deterministik di mesin zona apa pun.

## Kembangkan dari source

```bash
npm test          # node:test, 16 grup tes
node examples/contoh.js
node bin/besok.js "besok pagi jam 9"
```

## Struktur

```
src/
  zona.js    offset WIB/WITA/WIT + konversi instant <-> jam dinding
  angka.js   parser angka kata Indonesia
  parse.js   grammar ungkapan waktu
  format.js  formatTanggal, formatRelatif, formatJam, semuaZona
  index.js   ekspor publik
bin/besok.js CLI
index.d.ts   types
test/        tes node:test
examples/    contoh bot pengingat
openspec/    spec perubahan (proposal, design, tasks, spec)
```

## Rilis

15 Desember 2026. Project harian "1 Hari 1 Project".
Repo: https://github.com/junanda24/daily-besok

Lisensi MIT.
