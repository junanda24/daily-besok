// Zona waktu Indonesia: offset tetap, tidak ada DST.
// Trik wall-clock: geser instant sebesar offset, lalu baca dengan getter UTC.
// Hasilnya deterministik di mesin dengan zona apa pun.

export const ZONA = { WIB: 7, WITA: 8, WIT: 9 };

const JAM_MS = 3600_000;

export function offsetZona(zona) {
  const offset = ZONA[String(zona).toUpperCase()];
  if (offset === undefined) {
    throw new RangeError(`Zona tidak dikenal: ${zona}. Pakai WIB, WITA, atau WIT.`);
  }
  return offset;
}

/** Instant -> Date yang field UTC-nya adalah jam dinding di zona itu. */
export function keWallClock(instant, zona) {
  return new Date(instant.getTime() + offsetZona(zona) * JAM_MS);
}

/** Date wall-clock (field UTC = jam dinding) -> instant sebenarnya. */
export function dariWallClock(wall, zona) {
  return new Date(wall.getTime() - offsetZona(zona) * JAM_MS);
}

export function buatWall(tahun, bulan, tanggal, jam = 0, menit = 0, detik = 0) {
  return new Date(Date.UTC(tahun, bulan, tanggal, jam, menit, detik));
}
