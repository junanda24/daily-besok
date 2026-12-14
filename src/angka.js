// Parser angka kata bahasa Indonesia: "tiga", "dua belas", "dua puluh lima",
// "seratus", "tiga ratus lima". Cukup untuk ungkapan waktu (0-999).

const SATUAN = {
  nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
  enam: 6, tujuh: 7, delapan: 8, sembilan: 9,
};

/**
 * Baca angka kata dari awal array kata.
 * Mengembalikan { nilai, terpakai } (jumlah kata yang dikonsumsi) atau null.
 */
export function bacaAngkaKata(kata) {
  if (kata.length === 0) return null;
  if (/^\d+$/.test(kata[0])) return { nilai: Number(kata[0]), terpakai: 1 };

  let i = 0;
  let nilai = 0;
  let ada = false;

  // Ratusan: "seratus" atau "tiga ratus"
  if (kata[i] === 'seratus') {
    nilai += 100;
    i += 1;
    ada = true;
  } else if (SATUAN[kata[i]] !== undefined && kata[i + 1] === 'ratus') {
    nilai += SATUAN[kata[i]] * 100;
    i += 2;
    ada = true;
  }

  // Puluhan / belasan / satuan
  if (kata[i] === 'sepuluh') {
    nilai += 10;
    i += 1;
    ada = true;
  } else if (kata[i] === 'sebelas') {
    nilai += 11;
    i += 1;
    ada = true;
  } else if (SATUAN[kata[i]] !== undefined && kata[i + 1] === 'belas') {
    nilai += 10 + SATUAN[kata[i]];
    i += 2;
    ada = true;
  } else if (SATUAN[kata[i]] !== undefined && kata[i + 1] === 'puluh') {
    nilai += SATUAN[kata[i]] * 10;
    i += 2;
    ada = true;
    if (SATUAN[kata[i]] !== undefined) {
      nilai += SATUAN[kata[i]];
      i += 1;
    }
  } else if (SATUAN[kata[i]] !== undefined) {
    nilai += SATUAN[kata[i]];
    i += 1;
    ada = true;
  }

  return ada ? { nilai, terpakai: i } : null;
}
