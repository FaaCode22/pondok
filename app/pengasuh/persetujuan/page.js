import { prisma } from "@/lib/db";
import { Flash, StatusBadge } from "@/components/ui";
import Link from "next/link";
import { fmt } from "@/lib/time";
import { hitungHari } from "@/lib/rules";

export default async function Persetujuan({ searchParams }) {
  const [menunggu, riwayat] = await Promise.all([
    prisma.izin.findMany({
      where: { status: "MENUNGGU_PENGASUH" },
      include: { santri: { include: { wali: true } }, penjemput: true, dibuatOleh: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.izin.findMany({
      where: { jenis: "PULANG", status: { in: ["DISETUJUI", "DITOLAK", "SELESAI"] }, updatedAt: { gte: new Date(Date.now() - 30 * 86400000) } },
      include: { santri: true },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
  ]);
  const panjang = riwayat.filter((i) => hitungHari(i.mulai, i.selesai) > 3);

  return (
    <>
      <div className="page-heading-desktop">
        <h1>Persetujuan Izin Pulang</h1>
        <p className="sub">Izin pulang lebih dari 3 hari yang sudah diteruskan petugas keamanan. Anda dapat mengizinkan atau menolak.</p>
      </div>
      <Flash searchParams={searchParams} />

      {menunggu.length === 0 && <div className="card mute">Tidak ada izin yang menunggu persetujuan.</div>}

      {menunggu.length > 0 && (
        <div className="card">
          <h2>Menunggu keputusan Anda <span className="tabcount">{menunggu.length}</span></h2>
          <div className="scroll">
            <table>
              <thead><tr><th>Santri</th><th>Jadwal</th><th>Lama</th><th>Diajukan</th><th></th></tr></thead>
              <tbody>
                {menunggu.map((i) => (
                  <tr key={i.id}>
                    <td><b>{i.santri.nama}</b><div className="mute">{i.santri.nis} · kelas {i.santri.kelas}</div></td>
                    <td>{fmt(i.mulai)} s/d {fmt(i.selesai)}</td>
                    <td>{hitungHari(i.mulai, i.selesai)} hari</td>
                    <td className="mute">{fmt(i.createdAt)}</td>
                    <td><Link className="btn kecil" href={`/pengasuh/persetujuan/${i.id}`}>Lihat</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Keputusan 30 hari terakhir (izin pulang lebih dari 3 hari)</h2>
        <table>
          <thead><tr><th>Santri</th><th>Jadwal</th><th>Status</th></tr></thead>
          <tbody>
            {panjang.map((i) => <tr key={i.id}><td>{i.santri.nama}</td><td>{fmt(i.mulai)} s/d {fmt(i.selesai)}</td><td><StatusBadge status={i.status} />{i.catatan && <div className="mute">{i.catatan}</div>}</td></tr>)}
            {panjang.length === 0 && <tr><td colSpan={3} className="mute">Belum ada.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
