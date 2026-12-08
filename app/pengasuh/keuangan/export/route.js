import { requireRole } from "@/lib/auth";
import { ambilTransaksi, bacaRentang, csvSel } from "@/lib/keuangan";
import { bagianWIB } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request) {
  await requireRole("PENGASUH");
  const sp = Object.fromEntries(new URL(request.url).searchParams);
  const { dari, sampai, awal, akhir } = bacaRentang(sp);
  const transaksi = await ambilTransaksi(awal, akhir);

  const baris = [["Tanggal", "Jam (WIB)", "NIS", "Nama santri", "Kelas", "Jenis", "Jumlah (Rp)", "Saldo setelah (Rp)", "Petugas", "Catatan"]];
  for (const t of transaksi) {
    const p = bagianWIB(t.createdAt);
    baris.push([
      p.ymd, `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`,
      t.santri.nis, t.santri.nama, t.santri.kelas,
      t.jenis === "TOPUP" ? "Setoran" : "Pengambilan",
      t.jumlah, t.saldoSetelah, t.petugas.nama, t.catatan || "",
    ]);
  }
  // BOM agar Excel membaca UTF-8 dengan benar
  const csv = "﻿" + baris.map((b) => b.map(csvSel).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-keuangan-${dari}_${sampai}.csv"`,
    },
  });
}
