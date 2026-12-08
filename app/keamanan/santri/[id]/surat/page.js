import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import PrintButton from "@/components/PrintButton";
import { NAMA_PONDOK, POIN_PANGGIL_ORTU, POIN_KELUAR } from "@/lib/rules";
import { fmtTglPanjang, bagianWIB, awalHariWIB, fmt } from "@/lib/time";

const ROMAWI = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export default async function Surat({ params, searchParams }) {
  const petugas = await requireRole("KEAMANAN");
  const id = Number(params.id);
  if (!id) notFound();
  const s = await prisma.santri.findUnique({
    where: { id },
    include: { wali: true, tahunAjaran: true, poinLog: { orderBy: { createdAt: "asc" } } },
  });
  if (!s) notFound();

  if (s.poin < POIN_PANGGIL_ORTU) {
    return (
      <>
        <p><Link href={`/keamanan/santri/${s.id}`}>&larr; Kembali</Link></p>
        <div className="card">Poin {s.nama} baru {s.poin}. Surat pemanggilan tersedia setelah poin mencapai {POIN_PANGGIL_ORTU}.</div>
      </>
    );
  }

  const sekarang = new Date();
  const { ymd } = bagianWIB(sekarang);
  const bulan = Number(ymd.slice(5, 7));
  const tglMenghadap = /^\d{4}-\d{2}-\d{2}$/.test(searchParams?.tanggal || "") ? searchParams.tanggal : "";
  const jam = /^\d{2}:\d{2}$/.test(searchParams?.jam || "") ? searchParams.jam : "08.00";
  const nomor = `${String(s.id).padStart(3, "0")}/KEAMANAN/${ROMAWI[bulan]}/${ymd.slice(0, 4)}`;
  const dikeluarkan = s.poin >= POIN_KELUAR;

  return (
    <>
      <>
        <p className="noprint"><Link href={`/keamanan/santri/${s.id}`}>&larr; Kembali ke detail santri</Link></p>
        <form className="f noprint card" style={{ gridTemplateColumns: "1fr 1fr auto", alignItems: "end", maxWidth: 560 }}>
          <label>Tanggal menghadap<input type="date" name="tanggal" defaultValue={tglMenghadap} /></label>
          <label>Jam<input name="jam" defaultValue={jam} placeholder="08.00" /></label>
          <button className="btn sec" type="submit">Terapkan</button>
        </form>
        <p className="noprint"><PrintButton /></p>
      </>

      <div className="surat">
        <div className="kop">
          <h2>{NAMA_PONDOK.toUpperCase()}</h2>
          <div>Bagian Keamanan</div>
        </div>
        <table>
          <tbody>
            <tr><td>Nomor</td><td>: {nomor}</td></tr>
            <tr><td>Perihal</td><td>: <b>Pemanggilan Orang Tua/Wali Santri</b></td></tr>
          </tbody>
        </table>
        <p style={{ marginTop: "1rem" }}>
          Kepada Yth.<br />Bapak/Ibu {s.wali.nama}<br />Orang tua/wali dari ananda {s.nama}<br />di tempat
        </p>
        <p>Assalamu&apos;alaikum warahmatullahi wabarakatuh.</p>
        <p>
          Dengan hormat, melalui surat ini kami memberitahukan bahwa ananda berikut:
        </p>
        <table>
          <tbody>
            <tr><td>Nama</td><td>: {s.nama}</td></tr>
            <tr><td>NIS</td><td>: {s.nis}</td></tr>
            <tr><td>Kelas</td><td>: {s.kelas} (tahun ajaran {s.tahunAjaran.nama})</td></tr>
            <tr><td>Total poin pelanggaran</td><td>: <b>{s.poin}</b></td></tr>
          </tbody>
        </table>
        <p>
          telah mencapai {dikeluarkan ? `batas ${POIN_KELUAR} poin, yang menurut tata tertib pondok dapat berakibat ananda dikeluarkan dari pondok` : `${POIN_PANGGIL_ORTU} poin pelanggaran, sehingga sesuai tata tertib pondok orang tua/wali perlu dipanggil`}.
          Adapun rincian pelanggaran yang tercatat:
        </p>
        <ol>
          {s.poinLog.map((p) => <li key={p.id}>{fmt(p.createdAt)} - {p.alasan} (+{p.poin} poin)</li>)}
        </ol>
        <p>
          Sehubungan dengan hal tersebut, kami mohon kehadiran Bapak/Ibu di pondok pada:
        </p>
        <table>
          <tbody>
            <tr><td>Hari/tanggal</td><td>: {tglMenghadap ? fmtTglPanjang(awalHariWIB(tglMenghadap)) : "............................"}</td></tr>
            <tr><td>Pukul</td><td>: {jam} WIB</td></tr>
            <tr><td>Tempat</td><td>: Kantor Keamanan {NAMA_PONDOK}</td></tr>
          </tbody>
        </table>
        <p>Demikian surat ini kami sampaikan. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.</p>
        <p>Wassalamu&apos;alaikum warahmatullahi wabarakatuh.</p>
        <div style={{ marginTop: "1.6rem", textAlign: "right" }}>
          {fmtTglPanjang(sekarang)}<br />Petugas Keamanan,<br /><br /><br /><br />
          <b>{petugas.nama}</b>
        </div>
      </div>
    </>
  );
}
