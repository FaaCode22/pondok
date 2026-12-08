import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Flash, JenisBadge, StatusBadge, PoinBadge } from "@/components/ui";
import { aksiIzinPengasuh } from "@/app/actions/pengasuh";
import { fmt } from "@/lib/time";
import { hitungHari } from "@/lib/rules";

export default async function DetailPersetujuan({ params, searchParams }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const i = await prisma.izin.findUnique({
    where: { id },
    include: { santri: { include: { wali: true } }, penjemput: true, dibuatOleh: true },
  });
  if (!i) notFound();
  const menunggu = i.status === "MENUNGGU_PENGASUH";

  return (
    <>
      <p><Link href="/pengasuh/persetujuan" className="mute">← Kembali ke daftar</Link></p>
      <h1>Detail Izin Pulang</h1>
      <Flash searchParams={searchParams} />
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: ".5rem" }}>
          <h2>{i.santri.nama} <span className="mute">({i.santri.nis}, kelas {i.santri.kelas}, {i.santri.gender === "L" ? "putra" : "putri"})</span></h2>
          <div><JenisBadge jenis={i.jenis} /> <StatusBadge status={i.status} /></div>
        </div>
        <table>
          <tbody>
            <tr><td style={{ width: 160 }}>Jadwal</td><td>{fmt(i.mulai)} s/d {fmt(i.selesai)} ({hitungHari(i.mulai, i.selesai)} hari)</td></tr>
            <tr><td>Alasan</td><td>{i.alasan}</td></tr>
            <tr><td>Wali</td><td>{i.santri.wali.nama} ({i.santri.wali.phone || "-"})</td></tr>
            {i.penjemput && <tr><td>Penjemput</td><td>{i.penjemput.nama} ({i.penjemput.hubungan})</td></tr>}
            <tr><td>Poin pelanggaran</td><td><PoinBadge poin={i.santri.poin} /></td></tr>
            <tr><td>Diajukan oleh</td><td>{i.dibuatOleh.nama}, {fmt(i.createdAt)}</td></tr>
            {i.catatan && <tr><td>Catatan</td><td>{i.catatan}</td></tr>}
          </tbody>
        </table>

        {menunggu ? (
          <form action={aksiIzinPengasuh} className="f" style={{ marginTop: "1rem" }}>
            <input type="hidden" name="id" value={i.id} />
            <label>Alasan penolakan (wajib jika menolak, akan disampaikan kepada wali)
              <textarea name="catatan" rows={3} placeholder="Contoh: Santri sedang dalam masa pembinaan" />
            </label>
            <div className="aksi">
              <button className="btn" type="submit" name="aksi" value="setuju" formNoValidate style={{ flex: 1 }}>Izinkan</button>
              <button className="btn bahaya" type="submit" name="aksi" value="tolak" style={{ flex: 1 }}>Tolak</button>
            </div>
          </form>
        ) : (
          <p className="mute" style={{ marginTop: ".8rem" }}>Izin ini sudah diputuskan.</p>
        )}
      </div>
    </>
  );
}
