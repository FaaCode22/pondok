import Link from "next/link";
import { prisma } from "@/lib/db";
import { Flash, SantriPicker } from "@/components/ui";
import { buatIzinKeamanan } from "@/app/actions/keamanan";
import FormIzin from "@/components/FormIzin";

export default async function IzinBaru({ searchParams }) {
  const sekarang = new Date();
  const nis = (searchParams?.nis || "").trim();
  const santri = nis ? await prisma.santri.findUnique({ where: { nis }, include: { penjemput: true, wali: true } }) : null;
  const semua = santri ? [] : await prisma.santri.findMany({ where: { aktif: true }, orderBy: { nis: "asc" }, select: { id: true, nis: true, nama: true, gender: true, kelas: true } });
  const ujian = await prisma.pekanUjian.findMany({ where: { selesai: { gte: new Date() } }, orderBy: { mulai: "asc" } });

  return (
    <>
      <p><Link href="/keamanan/izin">&larr; Kembali ke daftar izin</Link></p>
      <h1>Buat izin baru</h1>
      <Flash searchParams={searchParams} />

      {!santri && (
        <div className="card" style={{ maxWidth: 520 }}>
          <h2>1. Pilih santri</h2>
          {nis && <p className="mute">NIS &quot;{nis}&quot; tidak ditemukan.</p>}
          <form className="f" method="get">
            <label>NIS / nama santri<SantriPicker santri={semua} /></label>
            <button className="btn" type="submit">Lanjut</button>
          </form>
        </div>
      )}

      {santri && (
        <div className="card" style={{ maxWidth: 640 }}>
          <h2>2. Isi izin untuk {santri.nama}</h2>
          <p className="mute">NIS {santri.nis} | {santri.gender === "L" ? "Putra" : "Putri"} | Wali: {santri.wali.nama} | <Link href="/keamanan/izin/baru">ganti santri</Link></p>


          <FormIzin
            action={buatIzinKeamanan}
            hiddenFields={{ nis: santri.nis }}
            gender={santri.gender}
            penjemput={santri.penjemput.map((p) => ({ id: p.id, nama: p.nama, hubungan: p.hubungan }))}
            ujian={ujian.map((u) => ({ nama: u.nama, mulai: u.mulai.toISOString(), selesai: u.selesai.toISOString() }))}
            sedangUjian={ujian.some((u) => u.mulai <= sekarang && u.selesai >= sekarang)}
            jenisList={[
              { value: "KELUAR", label: "Izin keluar (maks. 3 jam)" },
              { value: "PULANG", label: "Izin pulang (lebih dari 3 hari perlu pengasuh)" },
              { value: "BEROBAT", label: "Izin berobat (bebas durasi)" },
            ]}
          />
          {santri.gender === "P" && santri.penjemput.length === 0 && (
            <p className="mute">Belum ada penjemput terdaftar. <Link href={`/keamanan/santri/${santri.id}`}>Daftarkan penjemput dulu</Link>.</p>
          )}
        </div>
      )}
    </>
  );
}
