export type Zona = 'WIB' | 'WITA' | 'WIT';

export interface OpsiParse {
  /** Acuan "sekarang". Default: waktu saat fungsi dipanggil. */
  sekarang?: Date;
  /** Zona tafsir bila teks tidak menyebut zona. Default 'WIB'. */
  zona?: Zona;
  /**
   * Bila true (default), ungkapan yang sudah lewat digeser ke kemunculan
   * berikutnya: "jam 9 pagi" yang sudah lewat = besok, "17 Agustus" yang
   * sudah lewat = tahun depan.
   */
  maju?: boolean;
}

export interface HasilParse {
  tanggal: Date;
  iso: string;
  zona: Zona;
}

/**
 * Parse ungkapan waktu Indonesia: "besok pagi jam 9", "jam setengah
 * sembilan" (08.30), "senin depan", "tiga hari lagi". Null bila tidak paham.
 */
export function parseWaktu(teks: string, opsi?: OpsiParse): HasilParse | null;

/** Cari ungkapan waktu di dalam kalimat bebas. */
export function cariWaktu(teks: string, opsi?: OpsiParse): HasilParse | null;

export interface OpsiFormat {
  zona?: Zona;
  denganHari?: boolean;
  denganJam?: boolean;
}

/** "Selasa, 16 Desember 2026 pukul 09.00 WIB" */
export function formatTanggal(tanggal: Date, opsi?: OpsiFormat): string;

/** "09.00 WIB" */
export function formatJam(tanggal: Date, zona?: Zona): string;

/** { WIB: '09.00', WITA: '10.00', WIT: '11.00' } */
export function semuaZona(tanggal: Date): Record<Zona, string>;

/** "baru saja", "5 menit yang lalu", "3 hari lagi", "besok", "kemarin" */
export function formatRelatif(tanggal: Date, sekarang?: Date): string;

export const ZONA: Record<Zona, number>;
