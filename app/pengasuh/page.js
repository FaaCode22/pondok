import Link from "next/link";
import { prisma } from "@/lib/db";
import { PoinBadge } from "@/components/ui";
import { rupiah } from "@/lib/time";
import { ambilTransaksi, bacaRentang, ringkas } from "@/lib/keuangan";

export default async function BerandaPengasuh() {
  const { awal, akhir, dari, sampai } = bacaRentang({});
  const [total, putra, putri, perKelas, menunggu, diLuar, poinTinggi, saldo, transaksi, ujian] = await Promise.all([
    prisma.santri.count({ where: { aktif: true } }),
    prisma.santri.count({ where: { aktif: true, gender: "L" } }),
    prisma.santri.count({ where: { aktif: true, gender: "P" } }),
    prisma.santri.groupBy({ by: ["kelas"], where: { aktif: true }, _count: { _all: true }, orderBy: { kelas: "asc" } }),
    prisma.izin.count({ where: { status: "MENUNGGU_PENGASUH" } }),
    prisma.izin.count({ where: { keluarAt: { not: null }, kembaliAt: null } }),
    prisma.santri.findMany({ where: { aktif: true, poin: { gte: 50 } }, orderBy: { poin: "desc" }, take: 10 }),
    prisma.santri.aggregate({ where: { aktif: true }, _sum: { saldo: true } }),
    ambilTransaksi(awal, akhir),
    prisma.pekanUjian.findFirst({ where: { selesai: { gte: new Date() } }, orderBy: { mulai: "asc" } }),
  ]);
  const r = ringkas(transaksi);

  return (
    <>
      <h1>Beranda Pengasuh</h1>
      <p className="sub">Gambaran umum santri, perizinan, dan keuangan.</p>

      <div className="bento">
        <div className="tile hero">
          <div>
            <div className="k">Perlu keputusan Anda</div>
            <div className="n">{menunggu}</div>
            <div className="d">{menunggu > 0 ? "izin pulang lebih dari 3 hari menunggu persetujuan" : "Tidak ada izin yang menunggu saat ini."}</div>
          </div>
          {menunggu > 0 && <Link className="emas-btn" href="/pengasuh/persetujuan">Tinjau sekarang</Link>}
        </div>
        <div className="tile"><div className="k">Jumlah santri</div><div className="n">{total}</div><div className="d">{putra} putra, {putri} putri</div></div>
        <div className="tile"><div className="k">Di luar pondok</div><div className="n">{diLuar}</div><div className="d">sedang izin keluar/pulang</div></div>
        <div className="tile wide">
          <div className="k">Total saldo seluruh santri</div>
          <div className="n" style={{ fontSize: "1.7rem" }}>{rupiah(saldo._sum.saldo)}</div>
          <div className="d">30 hari: masuk {rupiah(r.topup)}, diambil {rupiah(r.ambil)}</div>
        </div>
      </div>

      <div className="cols">
        <div className="card">
          <h2>Ringkasan keuangan (30 hari terakhir)</h2>
          <table>
            <tbody>
              <tr><td>Total saldo seluruh santri</td><td className="kanan"><b>{rupiah(saldo._sum.saldo)}</b></td></tr>
              <tr><td>Uang saku masuk (setoran wali)</td><td className="kanan">{rupiah(r.topup)}</td></tr>
              <tr><td>Uang saku diambil santri</td><td className="kanan">{rupiah(r.ambil)}</td></tr>
            </tbody>
          </table>
          <p style={{ marginTop: ".7rem" }}><Link className="btn sec kecil" href={`/pengasuh/keuangan?dari=${dari}&sampai=${sampai}`}>Buka laporan lengkap</Link></p>
        </div>

        <div className="card">
          <h2>Jumlah santri per kelas</h2>
          <table>
            <thead><tr><th>Kelas</th><th className="kanan">Jumlah</th></tr></thead>
            <tbody>{perKelas.map((k) => <tr key={k.kelas}><td>{k.kelas}</td><td className="kanan">{k._count._all}</td></tr>)}</tbody>
          </table>
        </div>
      </div>

      <div className="cols">
        <div className="card">
          <h2>Poin pelanggaran tinggi</h2>
          {poinTinggi.length === 0 ? <p className="mute">Belum ada santri dengan poin 50 ke atas.</p> : (
            <table>
              <thead><tr><th>Santri</th><th>Poin</th><th>Tindak lanjut</th></tr></thead>
              <tbody>{poinTinggi.map((s) => (
                <tr key={s.id}><td>{s.nama}<div className="mute">{s.nis}</div></td><td><PoinBadge poin={s.poin} /></td><td>{s.poin >= 100 ? "Dikeluarkan" : "Panggil orang tua"}</td></tr>
              ))}</tbody>
            </table>
          )}
        </div>
        <div className="card">
          <h2>Pekan ujian terdekat</h2>
          {ujian ? <p>{ujian.nama}: {new Date(ujian.mulai).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" })} - {new Date(ujian.selesai).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" })}</p> : <p className="mute">Belum ada jadwal.</p>}
        </div>
      </div>
    </>
  );
}
