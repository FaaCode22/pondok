// Seluruh aturan bisnis pondok dikumpulkan di satu tempat agar mudah diubah & dijelaskan di laporan.
import { prisma } from "./db";
import { bagianWIB } from "./time";

export const MAX_KELUAR_MENIT = 180;       // izin keluar maksimal 3 jam
export const MAX_PULANG_HARI = 3;          // izin pulang > 3 hari wajib disetujui pengasuh
export const BATAS_AMBIL_HARIAN = 20000;   // maksimal pengambilan uang saku per hari
export const JAM_AMBIL_MULAI = 16;         // 16:00 WIB
export const JAM_AMBIL_SELESAI = 17;       // sampai sebelum 17:00 WIB
export const POIN_PANGGIL_ORTU = 50;
export const POIN_KELUAR = 100;
export const NAMA_PONDOK = process.env.NAMA_PONDOK || "Pondok Pesantren";

// pembulatan ke atas dalam hari kalender: 3 hari 1 menit dihitung 4 hari
export function hitungHari(mulai, selesai) {
  return Math.max(1, Math.ceil((selesai - mulai) / 86400000));
}

// Terlambat kembali:
//  <= 0 menit      : tepat waktu
//  < 60 menit      : teguran (0 poin)
//  60 - 120 menit  : 5 poin
//  > 120 menit     : 7 poin (5 + 2)
export function hitungPoinTelat(menit) {
  if (menit <= 0) return { poin: 0, kategori: "Tepat waktu" };
  if (menit < 60) return { poin: 0, kategori: "Teguran" };
  if (menit <= 120) return { poin: 5, kategori: "Terlambat 1-2 jam" };
  return { poin: 7, kategori: "Terlambat lebih dari 2 jam" };
}

export function statusPoin(poin) {
  if (poin >= POIN_KELUAR) return { level: "bahaya", teks: "Batas poin tercapai: dikeluarkan" };
  if (poin >= POIN_PANGGIL_ORTU) return { level: "waspada", teks: "Perlu pemanggilan orang tua" };
  return { level: "aman", teks: "Aman" };
}

// Apakah rentang [mulai, selesai] beririsan dengan pekan ujian? (izin pulang diblokir)
export async function cariPekanUjian(mulai, selesai) {
  return prisma.pekanUjian.findFirst({
    where: { mulai: { lte: selesai }, selesai: { gte: mulai } },
    orderBy: { mulai: "asc" },
  });
}

// Pengambilan uang saku hanya 16:00 - 16:59 WIB
export function jendelaAmbilTerbuka(date = new Date()) {
  const { hour } = bagianWIB(date);
  return hour >= JAM_AMBIL_MULAI && hour < JAM_AMBIL_SELESAI;
}
