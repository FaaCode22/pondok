import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Flash } from "@/components/ui";
import FormAksi from "@/components/FormAksi";
import { ubahProfilUser, resetPasswordUser, setAktifUser } from "@/app/actions/pengguna";

const PERAN = { KEAMANAN: "Petugas Keamanan", BENDAHARA: "Bendahara", PENGASUH: "Pengasuh", WALI: "Wali Santri" };

export default async function KelolaUser({ params, searchParams }) {
  const id = Number(params.id);
  if (!id) notFound();
  const u = await prisma.user.findUnique({ where: { id }, include: { anak: { orderBy: { nis: "asc" } } } });
  if (!u) notFound();

  return (
    <>
      <p><Link href="/keamanan/pengguna">&larr; Kembali ke daftar pengguna</Link></p>
      <h1>{u.nama}</h1>
      <p className="sub">{PERAN[u.role]} | username <code>{u.username}</code> | {u.aktif ? <span className="badge ok">Aktif</span> : <span className="badge err">Nonaktif</span>}</p>
      <Flash searchParams={searchParams} />

      <div className="cols">
        <div className="card">
          <h2>Profil</h2>
          <FormAksi action={ubahProfilUser} label="Simpan profil" resetSetelahOk={false}>
            <input type="hidden" name="userId" value={u.id} />
            <label>Nama lengkap<input name="nama" defaultValue={u.nama} required /></label>
            <label>No. HP/WhatsApp<input name="phone" defaultValue={u.phone || ""} /></label>
          </FormAksi>
        </div>

        <div className="card">
          <h2>Password</h2>
          <FormAksi action={resetPasswordUser} label="Reset password (acak)" pendingLabel="Mereset..." kelas="btn sec">
            <input type="hidden" name="userId" value={u.id} />
            <span className="mute">Password acak baru tampil sekali. Pemilik akun sebaiknya segera menggantinya.</span>
          </FormAksi>
        </div>

        <div className="card">
          <h2>Status akun</h2>
          <FormAksi action={setAktifUser} label={u.aktif ? "Nonaktifkan akun" : "Aktifkan akun"} kelas={u.aktif ? "btn bahaya" : "btn"} resetSetelahOk={false}>
            <input type="hidden" name="userId" value={u.id} />
            <input type="hidden" name="aktif" value={u.aktif ? "0" : "1"} />
            <span className="mute">Akun nonaktif tidak dapat login. Data dan riwayatnya tetap tersimpan.</span>
          </FormAksi>
        </div>
      </div>

      {u.role === "WALI" && (
        <div className="card">
          <h2>Anak yang diwalikan</h2>
          <table>
            <thead><tr><th>NIS</th><th>Nama</th><th>Kelas</th></tr></thead>
            <tbody>
              {u.anak.map((a) => <tr key={a.id}><td>{a.nis}</td><td><Link href={`/keamanan/santri/${a.id}`}>{a.nama}</Link></td><td>{a.kelas}</td></tr>)}
              {u.anak.length === 0 && <tr><td colSpan={3} className="mute">Belum ada.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
