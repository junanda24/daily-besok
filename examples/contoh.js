// Contoh pakai: bot pengingat sederhana.
// Jalankan: node examples/contoh.js
import { cariWaktu, formatRelatif, formatTanggal } from '../src/index.js';

const pesanUser = [
  'ingatkan aku besok pagi jam 9 buat bayar kos',
  'tolong ingetin senin depan jam setengah delapan buat rapat',
  '3 hari lagi jam 7 malam ada futsal',
  'halo, apa kabar?',
];

for (const pesan of pesanUser) {
  const hasil = cariWaktu(pesan);
  if (!hasil) {
    console.log(`"${pesan}" -> tidak ada waktu, abaikan`);
  } else {
    console.log(
      `"${pesan}"\n  -> ${formatTanggal(hasil.tanggal, { zona: hasil.zona })} (${formatRelatif(hasil.tanggal)})`,
    );
  }
}
