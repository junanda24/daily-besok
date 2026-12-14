import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cariWaktu, formatJam, formatRelatif, formatTanggal, parseWaktu, semuaZona,
} from '../src/index.js';

// Acuan tetap: Selasa, 15 Desember 2026 pukul 10.00 WIB (= 03.00 UTC).
const SEKARANG = new Date('2026-12-15T03:00:00.000Z');
const p = (teks, opsi = {}) => parseWaktu(teks, { sekarang: SEKARANG, ...opsi })?.iso ?? null;

test('kata hari, jam default 09.00', () => {
  assert.equal(p('hari ini'), '2026-12-15T02:00:00.000Z');
  assert.equal(p('besok'), '2026-12-16T02:00:00.000Z');
  assert.equal(p('lusa'), '2026-12-17T02:00:00.000Z');
  assert.equal(p('kemarin'), '2026-12-14T02:00:00.000Z');
  assert.equal(p('kemarin lusa'), '2026-12-13T02:00:00.000Z');
});

test('bagian hari', () => {
  assert.equal(p('besok pagi'), '2026-12-16T01:00:00.000Z'); // 08.00 WIB
  assert.equal(p('besok malam'), '2026-12-16T13:00:00.000Z'); // 20.00 WIB
  assert.equal(p('besok subuh'), '2026-12-15T22:00:00.000Z'); // 05.00 WIB
  assert.equal(p('nanti sore'), '2026-12-15T09:00:00.000Z'); // 16.00 WIB
  assert.equal(p('malam ini'), '2026-12-15T13:00:00.000Z');
});

test('jam eksplisit + bagian hari', () => {
  assert.equal(p('besok pagi jam 9'), '2026-12-16T02:00:00.000Z');
  assert.equal(p('besok jam 9 malam'), '2026-12-16T14:00:00.000Z'); // 21.00
  assert.equal(p('besok malam jam 9'), '2026-12-16T14:00:00.000Z');
  assert.equal(p('besok jam 4 sore'), '2026-12-16T09:00:00.000Z'); // 16.00
  assert.equal(p('besok jam 1 siang'), '2026-12-16T06:00:00.000Z'); // 13.00
  assert.equal(p('besok pukul 19.30'), '2026-12-16T12:30:00.000Z');
  assert.equal(p('besok 19:30'), '2026-12-16T12:30:00.000Z');
  assert.equal(p('besok jam sembilan'), '2026-12-16T02:00:00.000Z');
});

test('jam lisan khas Indonesia', () => {
  // Setengah sembilan = 08.30, bukan 09.30.
  assert.equal(p('besok jam setengah sembilan'), '2026-12-16T01:30:00.000Z');
  assert.equal(p('besok jam setengah sembilan malam'), '2026-12-16T13:30:00.000Z'); // 20.30
  assert.equal(p('besok jam sembilan kurang seperempat'), '2026-12-16T01:45:00.000Z'); // 08.45
  assert.equal(p('besok jam 9 lebih seperempat'), '2026-12-16T02:15:00.000Z'); // 09.15
  assert.equal(p('besok jam 9 kurang 10'), '2026-12-16T01:50:00.000Z'); // 08.50
  assert.equal(p('besok tengah malam'), '2026-12-15T17:00:00.000Z'); // 00.00 WIB tgl 16
  assert.equal(p('besok tengah hari'), '2026-12-16T05:00:00.000Z'); // 12.00
});

test('jam saja yang sudah lewat digeser besok (maju), bisa dimatikan', () => {
  // Sekarang 10.00 WIB: jam 9 pagi sudah lewat, jam 11 belum.
  assert.equal(p('jam 9 pagi'), '2026-12-16T02:00:00.000Z');
  assert.equal(p('jam 11 pagi'), '2026-12-15T04:00:00.000Z');
  assert.equal(p('jam 9 pagi', { maju: false }), '2026-12-15T02:00:00.000Z');
});

test('durasi relatif digit dan angka kata', () => {
  assert.equal(p('3 hari lagi'), '2026-12-18T03:00:00.000Z');
  assert.equal(p('tiga hari lagi'), '2026-12-18T03:00:00.000Z');
  assert.equal(p('dua belas hari lagi'), '2026-12-27T03:00:00.000Z');
  assert.equal(p('2 jam yang lalu'), '2026-12-15T01:00:00.000Z');
  assert.equal(p('dalam 2 jam'), '2026-12-15T05:00:00.000Z');
  assert.equal(p('15 menit lagi'), '2026-12-15T03:15:00.000Z');
  assert.equal(p('setengah jam lagi'), '2026-12-15T03:30:00.000Z');
  assert.equal(p('seperempat jam lagi'), '2026-12-15T03:15:00.000Z');
  assert.equal(p('sejam lagi'), '2026-12-15T04:00:00.000Z');
  assert.equal(p('seminggu lagi'), '2026-12-22T03:00:00.000Z');
  assert.equal(p('2 minggu lagi jam 8 pagi'), '2026-12-29T01:00:00.000Z');
  assert.equal(p('sebulan lagi'), '2027-01-15T03:00:00.000Z');
  assert.equal(p('setahun yang lalu'), '2025-12-15T03:00:00.000Z');
});

test('sebulan lagi dari 31 Januari clamp ke akhir Februari', () => {
  const jan31 = new Date('2026-01-31T03:00:00.000Z'); // 10.00 WIB
  assert.equal(
    parseWaktu('sebulan lagi', { sekarang: jan31 }).iso,
    '2026-02-28T03:00:00.000Z',
  );
});

test('weekday: depan, lalu, polos', () => {
  // Sekarang Selasa 15 Des 2026.
  assert.equal(p('senin depan'), '2026-12-21T02:00:00.000Z');
  assert.equal(p('senin lalu'), '2026-12-14T02:00:00.000Z');
  assert.equal(p('jumat'), '2026-12-18T02:00:00.000Z');
  assert.equal(p('hari minggu'), '2026-12-20T02:00:00.000Z');
  assert.equal(p('hari minggu depan'), '2026-12-20T02:00:00.000Z'); // Minggu, bukan +7 hari
  assert.equal(p('selasa depan'), '2026-12-22T02:00:00.000Z'); // bukan hari ini
  assert.equal(p('senin depan pukul 10'), '2026-12-21T03:00:00.000Z');
});

test('periode', () => {
  assert.equal(p('minggu depan'), '2026-12-22T02:00:00.000Z');
  assert.equal(p('minggu lalu'), '2026-12-08T02:00:00.000Z');
  assert.equal(p('bulan depan'), '2027-01-15T02:00:00.000Z');
  assert.equal(p('tahun depan'), '2027-12-15T02:00:00.000Z');
  assert.equal(p('akhir bulan ini'), '2026-12-31T02:00:00.000Z');
  assert.equal(p('awal bulan depan'), '2027-01-01T02:00:00.000Z');
  assert.equal(p('akhir pekan ini'), '2026-12-19T02:00:00.000Z'); // Sabtu
});

test('tanggal eksplisit', () => {
  assert.equal(p('17 Agustus 2027'), '2027-08-17T02:00:00.000Z');
  assert.equal(p('17/8/2027'), '2027-08-17T02:00:00.000Z');
  assert.equal(p('2027-08-17'), '2027-08-17T02:00:00.000Z');
  assert.equal(p('17 Agustus 2027 jam 10 pagi'), '2027-08-17T03:00:00.000Z');
  // Tanpa tahun dan sudah lewat -> tahun depan.
  assert.equal(p('17 Agustus'), '2027-08-17T02:00:00.000Z');
  assert.equal(p('20 Desember'), '2026-12-20T02:00:00.000Z');
  // Tanggal saja yang sudah lewat -> bulan depan.
  assert.equal(p('tanggal 20'), '2026-12-20T02:00:00.000Z');
  assert.equal(p('tanggal 10'), '2027-01-10T02:00:00.000Z');
  // Tanggal mustahil -> null, bukan tebakan.
  assert.equal(p('31 Februari 2027'), null);
});

test('zona waktu', () => {
  // 10.00 WITA = 02.00 UTC; zona di teks mengalahkan opsi.
  assert.equal(p('besok pukul 10 WITA'), '2026-12-16T02:00:00.000Z');
  assert.equal(p('besok pukul 10 WIT'), '2026-12-16T01:00:00.000Z');
  assert.equal(p('besok pukul 10', { zona: 'WITA' }), '2026-12-16T02:00:00.000Z');
  assert.equal(parseWaktu('besok pukul 10 WIT', { sekarang: SEKARANG }).zona, 'WIT');
  assert.throws(() => parseWaktu('besok', { zona: 'UTC' }), RangeError);
});

test('tidak paham -> null; mode ketat menolak sisa kata', () => {
  assert.equal(p('halo dunia'), null);
  assert.equal(p(''), null);
  assert.equal(p('ingatkan aku besok pagi jam 9 buat bayar kos'), null);
});

test('cariWaktu mengekstrak dari kalimat bebas', () => {
  const hasil = cariWaktu('ingatkan aku besok pagi jam 9 buat bayar kos', { sekarang: SEKARANG });
  assert.equal(hasil.iso, '2026-12-16T02:00:00.000Z');
  const meeting = cariWaktu('meeting senin depan jam 10 di kantor ya', { sekarang: SEKARANG });
  assert.equal(meeting.iso, '2026-12-21T03:00:00.000Z');
  assert.equal(cariWaktu('tidak ada waktu di sini', { sekarang: SEKARANG }), null);
});

test('formatTanggal, formatJam, semuaZona', () => {
  const t = new Date('2026-12-16T02:00:00.000Z'); // Rabu 09.00 WIB
  assert.equal(formatTanggal(t), 'Rabu, 16 Desember 2026 pukul 09.00 WIB');
  assert.equal(formatTanggal(t, { zona: 'WIT' }), 'Rabu, 16 Desember 2026 pukul 11.00 WIT');
  assert.equal(formatTanggal(t, { denganJam: false }), 'Rabu, 16 Desember 2026');
  assert.equal(formatJam(t, 'WITA'), '10.00 WITA');
  assert.deepEqual(semuaZona(t), { WIB: '09.00', WITA: '10.00', WIT: '11.00' });
});

test('formatRelatif', () => {
  const dari = (ms) => formatRelatif(new Date(SEKARANG.getTime() + ms), SEKARANG);
  assert.equal(dari(10_000), 'sebentar lagi');
  assert.equal(dari(-10_000), 'baru saja');
  assert.equal(dari(-5 * 60_000), '5 menit yang lalu');
  assert.equal(dari(3 * 3600_000), '3 jam lagi');
  assert.equal(dari(86_400_000), 'besok');
  assert.equal(dari(-86_400_000), 'kemarin');
  assert.equal(dari(3 * 86_400_000), '3 hari lagi');
  assert.equal(dari(-14 * 86_400_000), '2 minggu yang lalu');
  assert.equal(dari(90 * 86_400_000), '3 bulan lagi');
  assert.equal(dari(-400 * 86_400_000), '1 tahun yang lalu');
});

test('round-trip: parse lalu format', () => {
  const hasil = parseWaktu('besok pagi jam 9', { sekarang: SEKARANG });
  assert.equal(formatTanggal(hasil.tanggal), 'Rabu, 16 Desember 2026 pukul 09.00 WIB');
});
