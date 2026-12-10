import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/ui";
import { tandaiDibaca } from "@/app/actions/wali";
import { fmt } from "@/lib/time";

export default async function Notifikasi({ searchParams }) {
  const s = await requireRole("WALI");
  const daftar = await prisma.notifikasi.findMany({ where: { userId: s.id }, orderBy: { createdAt: "desc" }, take: 100 });
  const belum = daftar.filter((n) => !n.dibaca).length;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".5rem", marginBottom: "1rem" }}>
        <div className="page-heading-desktop"><h1>Notifikasi</h1><p className="sub" style={{ marginBottom: 0 }}>{belum} belum dibaca.</p></div>
        {belum > 0 && (
          <form action={tandaiDibaca}><button className="btn sec" type="submit">Tandai semua sudah dibaca</button></form>
        )}
      </div>
      <Flash searchParams={searchParams} />
      <div className="card">
        {daftar.length === 0 && <p className="mute">Belum ada notifikasi.</p>}
        {daftar.map((n) => (
          <div key={n.id} style={{ padding: ".7rem 0", borderBottom: "1px solid var(--garis)", opacity: n.dibaca ? 0.7 : 1 }}>
            <div><b>{n.judul}</b> {!n.dibaca && <span className="badge info">Baru</span>}</div>
            <div>{n.isi}</div>
            <div className="mute">{fmt(n.createdAt)}</div>
          </div>
        ))}
      </div>
    </>
  );
}
