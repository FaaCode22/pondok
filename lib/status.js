import { fmt } from "./time";

// Menentukan "status sekarang" seorang santri dari daftar izinnya (terbaru dulu).
// Mengembalikan { level: "ok" | "warn" | "info" | "err", teks }
export function statusSekarang(izinList, sekarang = new Date()) {
  const diLuar = izinList.find((i) => i.keluarAt && !i.kembaliAt);
  if (diLuar) {
    const telat = sekarang > diLuar.selesai && diLuar.jenis !== "BEROBAT";
    return {
      level: telat ? "err" : "warn",
      teks: `Sedang di luar pondok (${diLuar.jenis.toLowerCase()}), batas kembali ${fmt(diLuar.selesai)}${telat ? " - TERLAMBAT" : ""}`,
    };
  }
  const siapBerangkat = izinList.find((i) => i.status === "DISETUJUI" && !i.keluarAt);
  if (siapBerangkat) {
    return { level: "info", teks: `Izin ${siapBerangkat.jenis.toLowerCase()} disetujui, belum berangkat (${fmt(siapBerangkat.mulai)})` };
  }
  const pengasuh = izinList.find((i) => i.status === "MENUNGGU_PENGASUH");
  if (pengasuh) return { level: "info", teks: "Izin pulang menunggu persetujuan pengasuh" };
  const diajukan = izinList.find((i) => i.status === "DIAJUKAN");
  if (diajukan) return { level: "info", teks: "Pengajuan izin menunggu persetujuan petugas keamanan" };
  return { level: "ok", teks: "Berada di pondok" };
}
