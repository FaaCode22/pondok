import Link from "next/link";
import { prisma } from "@/lib/db";
import { Flash, PoinBadge } from "@/components/ui";
import RoleWidgetGrid from "@/components/RoleWidgetGrid";
import { waPemanggilan } from "@/lib/pemanggilan";
import { bagianWIB, awalHariWIB, fmt, fmtTgl, durasiTeks } from "@/lib/time";

export default async function Beranda({ searchParams }) {
  const sekarang = new Date();
  const awalHari = awalHariWIB(bagianWIB().ymd);

  const [total, putra, putri, diLuar, menungguKeamanan, ujianAktif, poinTinggi] = await Promise.all([
    prisma.santri.count({ where: { aktif: true } }),
    prisma.santri.count({ where: { aktif: true, gender: "L" } }),
    prisma.santri.count({ where: { aktif: true, gender: "P" } }),
    prisma.izin.findMany({
      where: { keluarAt: { not: null }, kembaliAt: null },
      include: { santri: true },
      orderBy: { selesai: "asc" },
    }),
    prisma.izin.count({ where: { status: "DIAJUKAN" } }),
    prisma.pekanUjian.findMany({ where: { selesai: { gte: awalHari } }, orderBy: { mulai: "asc" }, take: 3 }),
    prisma.santri.findMany({ where: { aktif: true, poin: { gte: 50 } }, orderBy: { poin: "desc" }, take: 10, include: { wali: true } }),
  ]);

  const sedangUjian = ujianAktif.find((u) => u.mulai <= sekarang && u.selesai >= sekarang);

  return (
    <>
      <div className="page-heading-desktop">
        <h1>Beranda Keamanan</h1>
        <p className="sub">Ringkasan hari ini.</p>
      </div>
      <Flash searchParams={searchParams} />

      {sedangUjian && (
        <div className="banner">Sedang pekan ujian: <b>{sedangUjian.nama}</b> ({fmtTgl(sedangUjian.mulai)} - {fmtTgl(sedangUjian.selesai)}). Izin pulang dinonaktifkan, kecuali izin berobat.</div>
      )}

      <RoleWidgetGrid rowHeight={215} widgets={[
        {
          id: "pengajuan",
          size: "wide",
          label: "Pengajuan wali menunggu",
          content: (
          <>
            <div className="role-widget-stack">
            <div className="k">Pengajuan wali menunggu</div>
            <div className="n">{menungguKeamanan}</div>
            <div className="d">{menungguKeamanan > 0 ? "perlu disetujui atau ditolak petugas keamanan" : "Tidak ada pengajuan yang menunggu."}</div>
            </div>
            {menungguKeamanan > 0 && <Link className="emas-btn" href="/keamanan/izin?status=DIAJUKAN">Tinjau sekarang</Link>}
          </>
          ),
        },
        { id: "santri", size: "sm", label: "Total santri aktif", content: <div className="role-widget-stack"><div className="k">Total santri aktif</div><div className="n">{total}</div><div className="d">{putra} putra, {putri} putri</div></div> },
        { id: "luar", size: "sm", label: "Di luar pondok", content: <div className="role-widget-stack"><div className="k">Di luar pondok</div><div className="n">{diLuar.length}</div><div className="d">belum dicatat kembali</div></div> },
        { id: "poin", size: "wide", label: "Poin tinggi", content: <div className="role-widget-stack"><div className="k">Poin tinggi (50 ke atas)</div><div className="n" style={{ fontSize: "1.85rem" }}>{poinTinggi.length}</div><div className="d">santri perlu tindak lanjut pemanggilan orang tua</div></div> },
      ]} />

      <div className="cols">
        <div className="card">
          <h2>Santri di luar pondok</h2>
          {diLuar.length === 0 ? <p className="mute">Tidak ada santri di luar.</p> : (
            <div className="scroll"><table>
              <thead><tr><th>Santri</th><th>Jenis</th><th>Batas kembali</th><th></th></tr></thead>
              <tbody>
                {diLuar.map((i) => {
                  const telat = Math.round((sekarang - i.selesai) / 60000);
                  return (
                    <tr key={i.id}>
                      <td>{i.santri.nama}<div className="mute">{i.santri.nis}</div></td>
                      <td>{i.jenis}</td>
                      <td>{fmt(i.selesai)}</td>
                      <td>{telat > 0 && i.jenis !== "BEROBAT" ? <span className="badge err">Telat {durasiTeks(telat)}</span> : <span className="badge ok">Sesuai waktu</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table></div>
          )}
        </div>

        <div className="card">
          <h2>Poin pelanggaran tinggi (50 ke atas)</h2>
          {poinTinggi.length === 0 ? <p className="mute">Belum ada.</p> : (
            <table>
              <thead><tr><th>Santri</th><th>Poin</th><th>Tindak lanjut</th><th></th></tr></thead>
              <tbody>
                {poinTinggi.map((s) => (
                  <tr key={s.id}>
                    <td><Link href={`/keamanan/santri/${s.id}`}>{s.nama}</Link></td>
                    <td><PoinBadge poin={s.poin} /></td>
                    <td>{s.poin >= 100 ? "Dikeluarkan" : "Panggil orang tua"}</td>
                    <td>
                      <div className="aksi">
                        {s.wali.phone && <a className="btn kecil" target="_blank" rel="noreferrer" href={waPemanggilan(s, s.wali)}>WhatsApp</a>}
                        <Link className="btn sec kecil" href={`/keamanan/santri/${s.id}/surat`}>Surat</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Pekan ujian mendatang</h2>
        {ujianAktif.length === 0 ? <p className="mute">Belum ada pekan ujian terjadwal. <Link href="/keamanan/ujian">Tambah pekan ujian</Link></p> : (
          <ul>{ujianAktif.map((u) => <li key={u.id}>{u.nama}: {fmtTgl(u.mulai)} - {fmtTgl(u.selesai)}</li>)}</ul>
        )}
      </div>
    </>
  );
}
