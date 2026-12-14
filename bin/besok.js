#!/usr/bin/env node
// CLI: besok "besok pagi jam 9" [--zona WITA] [--json]

import { cariWaktu, formatRelatif, formatTanggal, parseWaktu, semuaZona } from '../src/index.js';

const args = process.argv.slice(2);
const json = args.includes('--json');
const zonaIdx = args.indexOf('--zona');
const zona = zonaIdx >= 0 ? args[zonaIdx + 1] : undefined;
const teks = args
  .filter((a, i) => a !== '--json' && a !== '--zona' && (zonaIdx < 0 || i !== zonaIdx + 1))
  .join(' ')
  .trim();

if (!teks || teks === '--help' || teks === '-h') {
  console.log(`besok — parser waktu bahasa Indonesia

Pakai:
  besok "besok pagi jam 9"
  besok "jam setengah sembilan malam"
  besok "senin depan pukul 10 WITA"
  besok "ingatkan aku tiga hari lagi"   (kalimat bebas juga bisa)
  besok "lusa" --zona WIT --json`);
  process.exit(teks ? 0 : 1);
}

const hasil = parseWaktu(teks, { zona }) ?? cariWaktu(teks, { zona });
if (!hasil) {
  console.error(`Tidak paham ungkapan waktu di: "${teks}"`);
  process.exit(1);
}

if (json) {
  console.log(JSON.stringify({
    iso: hasil.iso,
    zona: hasil.zona,
    terformat: formatTanggal(hasil.tanggal, { zona: hasil.zona }),
    relatif: formatRelatif(hasil.tanggal),
    semuaZona: semuaZona(hasil.tanggal),
  }, null, 2));
} else {
  const z = semuaZona(hasil.tanggal);
  console.log(formatTanggal(hasil.tanggal, { zona: hasil.zona }));
  console.log(`ISO     : ${hasil.iso}`);
  console.log(`Relatif : ${formatRelatif(hasil.tanggal)}`);
  console.log(`Zona    : ${z.WIB} WIB · ${z.WITA} WITA · ${z.WIT} WIT`);
}
