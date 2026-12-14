// Arah sebaliknya: Date -> teks Indonesia, plus konversi antar zona.

import { keWallClock } from './zona.js';

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const pad = (n) => String(n).padStart(2, '0');

/**
 * "Selasa, 16 Desember 2026 pukul 09.00 WIB"
 * Opsi: zona (default WIB), denganHari, denganJam (default true).
 */
export function formatTanggal(tanggal, opsi = {}) {
  const zona = String(opsi.zona ?? 'WIB').toUpperCase();
  const wall = keWallClock(tanggal, zona);
  const inti = `${wall.getUTCDate()} ${NAMA_BULAN[wall.getUTCMonth()]} ${wall.getUTCFullYear()}`;
  let hasil = (opsi.denganHari ?? true) ? `${NAMA_HARI[wall.getUTCDay()]}, ${inti}` : inti;
  if (opsi.denganJam ?? true) {
    hasil += ` pukul ${pad(wall.getUTCHours())}.${pad(wall.getUTCMinutes())} ${zona}`;
  }
  return hasil;
}

/** Jam dinding di satu zona: "09.00 WIB" */
export function formatJam(tanggal, zona = 'WIB') {
  const z = String(zona).toUpperCase();
  const wall = keWallClock(tanggal, z);
  return `${pad(wall.getUTCHours())}.${pad(wall.getUTCMinutes())} ${z}`;
}

/** Jam yang sama di ketiga zona: { WIB: '09.00', WITA: '10.00', WIT: '11.00' } */
export function semuaZona(tanggal) {
  const hasil = {};
  for (const zona of ['WIB', 'WITA', 'WIT']) {
    const wall = keWallClock(tanggal, zona);
    hasil[zona] = `${pad(wall.getUTCHours())}.${pad(wall.getUTCMinutes())}`;
  }
  return hasil;
}

/**
 * Jarak relatif dalam bahasa sehari-hari:
 * "baru saja", "5 menit yang lalu", "3 jam lagi", "kemarin", "besok",
 * "2 minggu yang lalu", "3 bulan lagi", "1 tahun yang lalu".
 */
export function formatRelatif(tanggal, sekarang = new Date()) {
  const selisihMs = tanggal.getTime() - sekarang.getTime();
  const abs = Math.abs(selisihMs);
  const masaDepan = selisihMs > 0;

  const menit = Math.round(abs / 60_000);
  const jam = Math.round(abs / 3600_000);
  const hari = Math.floor(abs / 86_400_000); // "3 hari lagi jam 7 malam" tetap 3 hari

  let inti;
  if (abs < 45_000) return masaDepan ? 'sebentar lagi' : 'baru saja';
  else if (menit < 60) inti = `${menit} menit`;
  else if (jam < 24) inti = `${jam} jam`;
  else if (hari === 1) return masaDepan ? 'besok' : 'kemarin';
  else if (hari < 7) inti = `${hari} hari`;
  else if (hari < 30) inti = `${Math.round(hari / 7)} minggu`;
  else if (hari < 365) inti = `${Math.round(hari / 30)} bulan`;
  else inti = `${Math.round(hari / 365)} tahun`;

  return masaDepan ? `${inti} lagi` : `${inti} yang lalu`;
}
