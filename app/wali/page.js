import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Flash, PoinBadge } from "@/components/ui";
import { rupiah } from "@/lib/time";
import { statusSekarang } from "@/lib/status";
import { BATAS_AMBIL_HARIAN } from "@/lib/rules";

export default async function BerandaWali({ searchParams }) {
  const s = await requireRole("WALI");
  const anak = await prisma.santri.findMany({
    where: { waliId: s.id },
    include: { izin: { orderBy: { createdAt: "desc" }, take: 10 } },
    orderBy: { nama: "asc" },
  });

  return (
    <>
      <h1>Anak Saya</h1>
      <p className="sub">Ringkasan saldo, poin, dan status terkini.</p>
      <Flash searchParams={searchParams} />
      {anak.length === 0 && <div className="card">Belum ada santri yang terhubung dengan akun ini.</div>}
      <div className="cols">
        {anak.map((a) => {
          const st = statusSekarang(a.izin);
          return (
            <div className="card" key={a.id}>
              <h2>{a.nama}</h2>
              <p className="mute">NIS {a.nis} | {a.gender === "L" ? "Putra" : "Putri"} | Kelas {a.kelas}</p>
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: ".5rem" }}>
                <div className="stat">
                  <div className="n" style={{ fontSize: "1.25rem" }}>{rupiah(a.saldo)}</div>
                  <div className="l">Saldo uang saku</div>
                  {a.saldo < BATAS_AMBIL_HARIAN && <span className="badge warn">Saldo menipis</span>}
                </div>
                <div className="stat"><div className="n" style={{ fontSize: "1.25rem" }}>{a.poin}</div><div className="l">Poin pelanggaran</div></div>
              </div>
              <p><span className={`badge ${st.level}`}>Status sekarang</span> {st.teks}</p>
              <Link className="btn" href={`/wali/anak/${a.id}`}>Lihat detail & ajukan izin</Link>
            </div>
          );
        })}
      </div>
    </>
  );
}
