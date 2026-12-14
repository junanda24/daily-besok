# Proposal: besok — parser waktu bahasa manusia Indonesia

## Apa
npm package `besok` (nama terverifikasi kosong di registry, 2026-12-15): mengubah
ungkapan waktu sehari-hari orang Indonesia menjadi `Date` beneran.

```js
parseWaktu('besok pagi jam 9')        // besok 09.00 WIB
parseWaktu('jam setengah sembilan')   // 08.30 — konvensi Indonesia, bukan 09.30
parseWaktu('senin depan pukul 10 WITA')
parseWaktu('tiga hari lagi')
cariWaktu('ingatkan aku besok pagi jam 9 buat bayar kos')
```

Plus arah sebaliknya: `formatRelatif` ("3 hari lagi"), `formatTanggal`
("Selasa, 16 Desember 2026 pukul 09.00 WIB"), dan konversi WIB/WITA/WIT.
Ada CLI `besok "..."`.

## Kenapa ini mengejutkan
Library tanggal Indonesia yang ada cuma bisa *memformat* (Date → teks) dan
relative-time output. Tidak ada yang bisa *membaca* cara orang Indonesia
benar-benar ngomong soal waktu — padahal itu persis yang dibutuhkan bot WA,
aplikasi pengingat, dan asisten chat: user ngetik "besok pagi jam 9",
aplikasi harus paham. Detail lokalnya yang bikin beda: "setengah sembilan"
= 08.30, "lusa", "kemarin lusa", "jam 9 malam", angka kata ("tiga hari
lagi"), dan tiga zona waktu Indonesia.

## Kenapa npm package, kenapa tanpa backend
Konsumennya developer yang bikin bot/pengingat; parser murni client-side,
zero dependency, deterministik (offset WIB/WITA/WIT tetap, Indonesia tidak
punya DST). Backend tidak memberi apa-apa di sini.

## Uji bar scope
Bukan utilitas satu fungsi: grammar parser (relatif, hari, weekday, periode,
jam lisan, tanggal eksplisit, zona), ekstraksi dari kalimat bebas, formatter
relatif + absolut, konversi zona, CLI, types. Selevel patokan, bukan receh.

## Tambahan wajib
- Anti-AI-slop: copy README ditulis plain, contoh konkret, tanpa kata hias.
- IP check: tidak ada aset pihak ketiga; semua kode original.
- CODE_STANDARDS + ARCHITECTURE: ESM, named exports, const default, strict
  equality; library tanpa UI/backend — state tidak ada (fungsi murni),
  jadi lima keranjang state tidak terpakai; modul dipisah per tanggung jawab
  (angka / zona / parse / format), tanpa import melingkar.
