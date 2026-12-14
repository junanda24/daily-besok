# Spec: besok

## Requirement: parse ungkapan relatif
Parser SHALL memahami durasi relatif digit maupun angka kata.
- WHEN "3 hari lagi" / "tiga hari lagi" THEN hasil = sekarang + 3 hari, jam sama.
- WHEN "2 jam yang lalu" THEN hasil = sekarang − 2 jam.
- WHEN "setengah jam lagi" / "seperempat jam lagi" / "sejam lagi" / "seminggu lagi"
  THEN hasil bergeser 30 menit / 15 menit / 1 jam / 7 hari.
- WHEN "sebulan lagi" pada 31 Januari THEN hasil 28/29 Februari (clamp akhir bulan).

## Requirement: parse kata hari dan periode
- WHEN "hari ini" / "besok" / "lusa" / "kemarin" / "kemarin lusa"
  THEN tanggal bergeser 0/+1/+2/−1/−2 hari; tanpa jam eksplisit jam default 09.00.
- WHEN "senin depan" THEN Senin berikutnya yang strictly di masa depan.
- WHEN "senin lalu" THEN Senin terakhir yang strictly di masa lalu.
- WHEN "minggu depan" / "bulan depan" / "tahun lalu" THEN geser 7 hari / 1 bulan / 1 tahun.
- WHEN "akhir bulan ini" THEN hari terakhir bulan berjalan.
- WHEN "awal bulan depan" THEN tanggal 1 bulan berikutnya.

## Requirement: parse jam lisan Indonesia
- WHEN "jam setengah sembilan" THEN 08.30 (konvensi Indonesia).
- WHEN "jam sembilan kurang seperempat" THEN 08.45.
- WHEN "jam 9 malam" THEN 21.00; "jam 4 sore" THEN 16.00; "jam 1 siang" THEN 13.00.
- WHEN "pukul 19.30" / "19:30" THEN 19.30.
- WHEN "besok pagi" THEN besok 08.00; "besok malam" THEN besok 20.00.
- WHEN jam saja sudah lewat hari ini dan opsi maju aktif (default)
  THEN hasil digeser ke besok.

## Requirement: tanggal eksplisit dan zona
- WHEN "17 Agustus 2026" / "17/8/2026" / "2026-08-17" THEN tanggal itu, jam default 09.00.
- WHEN "17 Agustus" sudah lewat tahun ini THEN tahun depan (opsi maju).
- WHEN teks menyebut WIB/WITA/WIT THEN jam ditafsirkan di zona itu,
  mengalahkan opsi zona.
- WHEN teks tidak mengandung waktu THEN hasil null, bukan tebakan.

## Requirement: ekstraksi dari kalimat
`cariWaktu` SHALL menemukan ungkapan waktu di dalam kalimat bebas.
- WHEN "ingatkan aku besok pagi jam 9 buat bayar kos" THEN besok 09.00.

## Requirement: format dan konversi
- `formatRelatif` SHALL menghasilkan "baru saja", "5 menit yang lalu",
  "3 hari lagi", "kemarin", "besok" sesuai jarak.
- `formatTanggal` SHALL menghasilkan "Selasa, 16 Desember 2026 pukul 09.00 WIB".
- `semuaZona` SHALL memberi jam yang sama dalam WIB, WITA, WIT.

## Requirement: CLI
- WHEN `besok "besok pagi jam 9"` THEN mencetak tanggal terformat + ISO.
- WHEN input tidak dikenal THEN exit code bukan nol dan pesan jelas.
