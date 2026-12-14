// Grammar ungkapan waktu bahasa Indonesia -> Date.
// Pendekatan: ekstrak komponen (tanggal / geser hari / durasi / jam) dari teks,
// lalu gabungkan. Mode ketat (parseWaktu) menolak sisa kata yang tidak dikenal;
// mode longgar (cariWaktu) mencari ungkapan waktu di dalam kalimat bebas.

import { bacaAngkaKata } from './angka.js';
import { buatWall, dariWallClock, keWallClock, offsetZona } from './zona.js';

const BULAN = {
  januari: 0, jan: 0, februari: 1, feb: 1, maret: 2, mar: 2, april: 3, apr: 3,
  mei: 4, juni: 5, jun: 5, juli: 6, jul: 6, agustus: 7, agu: 7, ags: 7,
  september: 8, sep: 8, oktober: 9, okt: 9, november: 10, nov: 10,
  desember: 11, des: 11,
};

// JS getUTCDay: Minggu=0 ... Sabtu=6
const HARI = { minggu: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, sabtu: 6 };

// Jam default tiap bagian hari bila disebut tanpa angka jam.
const BAGIAN_HARI = {
  subuh: 5, pagi: 8, siang: 12, sore: 16, petang: 18, magrib: 18, malam: 20,
};

const NUM = String.raw`(?:\d{1,2}|dua belas|sebelas|sepuluh|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)`;
const DAYPART = String.raw`(pagi|siang|sore|petang|magrib|malam|subuh)`;

function normalisasi(teks) {
  return String(teks)
    .toLowerCase()
    .replace(/[,.!?;](?!\d)/g, ' ')
    .replace(/(?<!\d)[,.!?;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function nilaiNum(s) {
  const hasil = bacaAngkaKata(s.trim().split(' '));
  return hasil ? hasil.nilai : null;
}

function tambahBulan(wall, n) {
  const tahun = wall.getUTCFullYear();
  const bulan = wall.getUTCMonth() + n;
  const hariTerakhir = new Date(Date.UTC(tahun, bulan + 1, 0)).getUTCDate();
  const tanggal = Math.min(wall.getUTCDate(), hariTerakhir);
  return buatWall(
    tahun, bulan, tanggal,
    wall.getUTCHours(), wall.getUTCMinutes(), wall.getUTCSeconds(),
  );
}

function tanggalValid(tahun, bulan, tanggal) {
  const d = buatWall(tahun, bulan, tanggal);
  return d.getUTCFullYear() === tahun && d.getUTCMonth() === bulan
    && d.getUTCDate() === tanggal;
}

// Sesuaikan jam 1-12 dengan bagian hari: "jam 9 malam" -> 21, "jam 1 siang" -> 13.
function sesuaikanBagianHari(jam, bagian) {
  if (!bagian) return jam;
  if (bagian === 'malam') return jam === 12 ? 0 : jam < 12 ? jam + 12 : jam;
  if (bagian === 'siang' || bagian === 'sore' || bagian === 'petang' || bagian === 'magrib') {
    return jam < 12 ? jam + 12 : jam;
  }
  return jam; // pagi / subuh: apa adanya
}

function ekstrakTanggalEksplisit(s, wallNow) {
  let m = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (m) {
    return {
      sisa: s.replace(m[0], ' '),
      tanggal: { tahun: +m[1], bulan: +m[2] - 1, hari: +m[3], adaTahun: true },
    };
  }
  m = s.match(new RegExp(String.raw`\b(?:tanggal )?(\d{1,2}) (${Object.keys(BULAN).join('|')})(?: (\d{4}))?\b`));
  if (m) {
    return {
      sisa: s.replace(m[0], ' '),
      tanggal: {
        tahun: m[3] ? +m[3] : wallNow.getUTCFullYear(),
        bulan: BULAN[m[2]], hari: +m[1], adaTahun: Boolean(m[3]),
      },
    };
  }
  m = s.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);
  if (m) {
    const tahun = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : wallNow.getUTCFullYear();
    return {
      sisa: s.replace(m[0], ' '),
      tanggal: { tahun, bulan: +m[2] - 1, hari: +m[1], adaTahun: Boolean(m[3]) },
    };
  }
  m = s.match(/\btanggal (\d{1,2})\b/);
  if (m) {
    return {
      sisa: s.replace(m[0], ' '),
      tanggal: {
        tahun: wallNow.getUTCFullYear(), bulan: wallNow.getUTCMonth(),
        hari: +m[1], adaTahun: false, hanyaTanggal: true,
      },
    };
  }
  return { sisa: s, tanggal: null };
}

const SATUAN_MS = {
  detik: 1000, menit: 60_000, jam: 3600_000, hari: 86_400_000, minggu: 604_800_000,
};
const SE_SATUAN = {
  sejam: ['jam', 1], sehari: ['hari', 1], seminggu: ['minggu', 1],
  sebulan: ['bulan', 1], setahun: ['tahun', 1], semenit: ['menit', 1],
};

// "3 hari lagi", "tiga hari yang lalu", "dalam 2 jam", "setengah jam lagi", "sejam lagi"
function ekstrakDurasi(s) {
  const kata = s.split(' ').filter(Boolean);
  for (let i = 0; i < kata.length; i += 1) {
    const se = SE_SATUAN[kata[i]];
    const arahSe = kata[i + 1] === 'lagi' || kata[i + 1] === 'kemudian' ? 1
      : kata.slice(i + 1, i + 3).join(' ') === 'yang lalu' ? -1 : 0;
    if (se && arahSe !== 0) {
      const hapus = arahSe === -1 ? 3 : 2;
      kata.splice(i, hapus);
      return { sisa: kata.join(' '), durasi: { satuan: se[0], nilai: se[1] * arahSe } };
    }

    const satuan = kata[i];
    if (!SATUAN_MS[satuan] && satuan !== 'bulan' && satuan !== 'tahun') continue;

    // Arah: "lagi"/"kemudian" sesudah, "yang lalu" sesudah, atau "dalam" sebelum angka.
    let arah = 0;
    let hapusSesudah = 0;
    if (kata[i + 1] === 'lagi' || kata[i + 1] === 'kemudian') { arah = 1; hapusSesudah = 1; }
    if (kata.slice(i + 1, i + 3).join(' ') === 'yang lalu') { arah = -1; hapusSesudah = 2; }

    // Angka sebelum satuan: digit / angka kata / setengah / seperempat (khusus jam).
    let nilai = null;
    let mulai = i;
    if ((kata[i - 1] === 'setengah' || kata[i - 1] === 'seperempat') && satuan === 'jam') {
      nilai = kata[i - 1] === 'setengah' ? 0.5 : 0.25;
      mulai = i - 1;
    } else {
      for (let j = Math.max(0, i - 4); j < i; j += 1) {
        const baca = bacaAngkaKata(kata.slice(j, i));
        if (baca && j + baca.terpakai === i) { nilai = baca.nilai; mulai = j; break; }
      }
    }
    if (nilai === null) continue;
    if (arah === 0 && kata[mulai - 1] === 'dalam') { arah = 1; mulai -= 1; }
    if (arah === 0) continue;

    kata.splice(mulai, i - mulai + 1 + hapusSesudah);
    return { sisa: kata.join(' '), durasi: { satuan, nilai: nilai * arah } };
  }
  return { sisa: s, durasi: null };
}

function ekstrakPeriode(s, wallNow) {
  const y = wallNow.getUTCFullYear();
  const mo = wallNow.getUTCMonth();
  const d = wallNow.getUTCDate();
  const dow = wallNow.getUTCDay();
  const pola = [
    [/\bakhir bulan ini\b/, { tanggal: { tahun: y, bulan: mo, hari: new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), adaTahun: true } }],
    [/\bawal bulan depan\b/, { tanggal: { tahun: y + Math.floor((mo + 1) / 12), bulan: (mo + 1) % 12, hari: 1, adaTahun: true } }],
    [/\bakhir minggu ini\b/, { geserHari: (7 - dow) % 7 }],
    [/\bakhir pekan ini\b/, { geserHari: (6 - dow + 7) % 7 }],
    [/\bawal minggu depan\b/, { geserHari: ((1 - dow + 7) % 7) || 7 }],
    // (?<!hari ): "hari minggu depan" = hari Minggu berikutnya, bukan +7 hari.
    [/(?<!hari )\bminggu depan\b/, { geserHari: 7 }],
    [/(?<!hari )\bminggu lalu\b/, { geserHari: -7 }],
    [/\bbulan depan\b/, { geserBulan: 1 }],
    [/\bbulan lalu\b/, { geserBulan: -1 }],
    [/\btahun depan\b/, { geserBulan: 12 }],
    [/\btahun lalu\b/, { geserBulan: -12 }],
  ];
  for (const [regex, hasil] of pola) {
    if (regex.test(s)) return { sisa: s.replace(regex, ' '), ...hasil, tanggal: hasil.tanggal ?? null, geserHari: hasil.geserHari ?? null, geserBulan: hasil.geserBulan ?? 0, d };
  }
  return { sisa: s, tanggal: null, geserHari: null, geserBulan: 0 };
}

function ekstrakKataHari(s) {
  const pola = [
    [/\bkemarin lusa\b/, -2],
    [/\bbesok lusa\b/, 2],
    [/\bhari ini\b/, 0],
    [/\bkemarin\b/, -1],
    [/\bbesok\b/, 1],
    [/\blusa\b/, 2],
  ];
  for (const [regex, geser] of pola) {
    if (regex.test(s)) return { sisa: s.replace(regex, ' '), geserHari: geser };
  }
  return { sisa: s, geserHari: null };
}

function ekstrakWeekday(s, wallNow, maju) {
  const m = s.match(/\b(?:hari )?(senin|selasa|rabu|kamis|jumat|sabtu|minggu)( depan| lalu| ini)?\b/);
  if (!m) return { sisa: s, geserHari: null, weekdayPolos: false };
  // "minggu" polos ambigu (Sunday vs pekan): hanya terima dengan "hari" atau penanda.
  if (m[1] === 'minggu' && !m[0].startsWith('hari') && !m[2]) {
    return { sisa: s, geserHari: null, weekdayPolos: false };
  }
  const target = HARI[m[1]];
  const dow = wallNow.getUTCDay();
  let geser;
  if (m[2] === ' depan') geser = ((target - dow + 7) % 7) || 7;
  else if (m[2] === ' lalu') geser = -(((dow - target + 7) % 7) || 7);
  else if (m[2] === ' ini' || !maju) geser = (target - dow + 7) % 7;
  else geser = (target - dow + 7) % 7; // polos + maju: kemunculan berikutnya termasuk hari ini
  return { sisa: s.replace(m[0], ' '), geserHari: geser, weekdayPolos: !m[2] };
}

function ekstrakJam(s) {
  let m = s.match(/\btengah malam\b/);
  if (m) return { sisa: s.replace(m[0], ' '), jam: { h: 0, m: 0 } };
  m = s.match(/\btengah hari\b/);
  if (m) return { sisa: s.replace(m[0], ' '), jam: { h: 12, m: 0 } };

  // "jam setengah sembilan (malam)" = 08.30 (20.30) — konvensi Indonesia.
  m = s.match(new RegExp(String.raw`\b(?:jam|pukul) setengah (${NUM})(?: ${DAYPART})?\b`));
  if (m) {
    const h = sesuaikanBagianHari(nilaiNum(m[1]) - 1, m[2]);
    return { sisa: s.replace(m[0], ' '), jam: { h: (h + 24) % 24, m: 30 } };
  }

  // "jam sembilan kurang seperempat" = 08.45; "jam 9 lebih 10" = 09.10
  m = s.match(new RegExp(String.raw`\b(?:jam|pukul) (${NUM}) (kurang|lebih) (seperempat|${NUM})(?: menit)?(?: ${DAYPART})?\b`));
  if (m) {
    const dasar = nilaiNum(m[1]);
    const menit = m[3] === 'seperempat' ? 15 : nilaiNum(m[3]);
    let h = dasar;
    let min = m[2] === 'kurang' ? -menit : menit;
    if (min < 0) { h -= 1; min += 60; }
    if (min >= 60) { h += 1; min -= 60; }
    return { sisa: s.replace(m[0], ' '), jam: { h: sesuaikanBagianHari(h, m[4]) % 24, m: min } };
  }

  // "pukul 19.30", "jam 9.15 pagi", "19:30"
  m = s.match(new RegExp(String.raw`\b(?:jam|pukul) (\d{1,2})[.:](\d{2})(?: ${DAYPART})?\b`))
    || s.match(new RegExp(String.raw`\b(\d{1,2}):(\d{2})(?: ${DAYPART})?\b`));
  if (m) {
    return { sisa: s.replace(m[0], ' '), jam: { h: sesuaikanBagianHari(+m[1], m[3]) % 24, m: +m[2] } };
  }

  // "jam 9", "jam sembilan malam"
  m = s.match(new RegExp(String.raw`\b(?:jam|pukul) (${NUM})(?: ${DAYPART})?\b`));
  if (m) {
    return { sisa: s.replace(m[0], ' '), jam: { h: sesuaikanBagianHari(nilaiNum(m[1]), m[2]) % 24, m: 0 } };
  }

  // Bagian hari saja: "besok pagi", "nanti malam", "malam ini"
  m = s.match(new RegExp(String.raw`\b${DAYPART}( ini)?\b`));
  if (m) {
    return { sisa: s.replace(m[0], ' '), jam: { h: BAGIAN_HARI[m[1]], m: 0 }, bagianHariSaja: true };
  }

  return { sisa: s, jam: null, bagianHariSaja: false };
}

const KATA_ISIAN = new Set(['pada', 'di', 'nanti', 'ini', 'yang', 'akan', 'datang', 'hari']);

function parseInternal(teks, opsi, ketat) {
  const sekarang = opsi.sekarang ?? new Date();
  const maju = opsi.maju ?? true;
  let zona = String(opsi.zona ?? 'WIB').toUpperCase();
  offsetZona(zona); // validasi awal

  let s = normalisasi(teks);
  const zonaDiTeks = s.match(/\b(wib|wita|wit)\b/);
  if (zonaDiTeks) {
    zona = zonaDiTeks[1].toUpperCase();
    s = s.replace(zonaDiTeks[0], ' ');
  }

  const wallNow = keWallClock(sekarang, zona);

  const eksplisit = ekstrakTanggalEksplisit(s, wallNow);
  s = eksplisit.sisa;
  const dur = ekstrakDurasi(s);
  s = dur.sisa;
  const periode = ekstrakPeriode(s, wallNow);
  s = periode.sisa;
  const kataHari = ekstrakKataHari(s);
  s = kataHari.sisa;
  const weekday = kataHari.geserHari === null && periode.geserHari === null
    ? ekstrakWeekday(s, wallNow, maju)
    : { sisa: s, geserHari: null, weekdayPolos: false };
  s = weekday.sisa;
  const jamHasil = ekstrakJam(s);
  s = jamHasil.sisa;
  // Bagian hari terpisah dari jamnya: "besok pagi jam 9", "besok malam jam 9" (= 21.00)
  if (jamHasil.jam && !jamHasil.bagianHariSaja) {
    const bagian = s.match(new RegExp(String.raw`\b${DAYPART}\b`));
    if (bagian) {
      jamHasil.jam = { h: sesuaikanBagianHari(jamHasil.jam.h, bagian[1]) % 24, m: jamHasil.jam.m };
      s = s.replace(bagian[0], ' ');
    }
  }

  const tanggal = eksplisit.tanggal ?? periode.tanggal;
  const geserHari = kataHari.geserHari ?? periode.geserHari ?? weekday.geserHari;
  const adaKomponen = Boolean(tanggal || dur.durasi || geserHari !== null
    || periode.geserBulan || jamHasil.jam);
  if (!adaKomponen) return null;

  if (ketat) {
    const sisaKata = s.split(' ').filter((k) => k && !KATA_ISIAN.has(k));
    if (sisaKata.length > 0) return null;
  }

  let wall;
  const hanyaJam = !tanggal && !dur.durasi && geserHari === null && !periode.geserBulan;

  if (dur.durasi && !jamHasil.jam && !tanggal && geserHari === null) {
    // Durasi murni: geser dari sekarang, jam persis dipertahankan.
    const { satuan, nilai } = dur.durasi;
    if (satuan === 'bulan') wall = tambahBulan(wallNow, nilai);
    else if (satuan === 'tahun') wall = tambahBulan(wallNow, nilai * 12);
    else wall = new Date(wallNow.getTime() + nilai * SATUAN_MS[satuan]);
  } else {
    let basis;
    if (tanggal) {
      if (!tanggalValid(tanggal.tahun, tanggal.bulan, tanggal.hari)) return null;
      basis = buatWall(tanggal.tahun, tanggal.bulan, tanggal.hari);
    } else {
      basis = buatWall(wallNow.getUTCFullYear(), wallNow.getUTCMonth(), wallNow.getUTCDate());
      if (periode.geserBulan) basis = tambahBulan(basis, periode.geserBulan);
      if (dur.durasi) {
        const { satuan, nilai } = dur.durasi;
        if (satuan === 'bulan') basis = tambahBulan(basis, nilai);
        else if (satuan === 'tahun') basis = tambahBulan(basis, nilai * 12);
        else basis = new Date(basis.getTime() + nilai * SATUAN_MS[satuan]);
      }
      if (geserHari !== null) basis = new Date(basis.getTime() + geserHari * SATUAN_MS.hari);
    }
    const jam = jamHasil.jam ?? { h: 9, m: 0 }; // default pengingat: 09.00
    wall = buatWall(
      basis.getUTCFullYear(), basis.getUTCMonth(), basis.getUTCDate(), jam.h, jam.m,
    );

    if (maju && hanyaJam && wall <= wallNow) {
      wall = new Date(wall.getTime() + SATUAN_MS.hari);
    }
    if (maju && weekday.weekdayPolos && wall <= wallNow) {
      wall = new Date(wall.getTime() + 7 * SATUAN_MS.hari);
    }
    if (maju && tanggal && !tanggal.adaTahun) {
      const hariIni = buatWall(wallNow.getUTCFullYear(), wallNow.getUTCMonth(), wallNow.getUTCDate());
      if (basis < hariIni) {
        wall = tanggal.hanyaTanggal
          ? tambahBulan(wall, 1)
          : tambahBulan(wall, 12);
      }
    }
  }

  const tanggalHasil = dariWallClock(wall, zona);
  return { tanggal: tanggalHasil, iso: tanggalHasil.toISOString(), zona };
}

/**
 * Parse ungkapan waktu Indonesia menjadi Date.
 * @param {string} teks mis. "besok pagi jam 9", "jam setengah sembilan", "senin depan"
 * @param {{sekarang?: Date, zona?: 'WIB'|'WITA'|'WIT', maju?: boolean}} [opsi]
 * @returns {{tanggal: Date, iso: string, zona: string} | null}
 */
export function parseWaktu(teks, opsi = {}) {
  return parseInternal(teks, opsi, true);
}

/**
 * Cari ungkapan waktu di dalam kalimat bebas, mis.
 * "ingatkan aku besok pagi jam 9 buat bayar kos".
 */
export function cariWaktu(teks, opsi = {}) {
  return parseInternal(teks, opsi, false);
}
