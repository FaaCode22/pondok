import Link from "next/link";
import { prisma } from "@/lib/db";
import { PoinBadge } from "@/components/ui";
import RoleWidgetGrid from "@/components/RoleWidgetGrid";
import { rupiah } from "@/lib/time";
import { ambilTransaksi, bacaRentang, ringkas } from "@/lib/keuangan";

function formatTanggalPanjangID(date) {
  return new Date(date).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" });
}

function bagianTanggalBadge(date) {
  const d = new Date(date);
  const tgl = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit" }).format(d);
  const bln = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", month: "short" }).format(d).replace(".", "").toUpperCase();
  return { tgl, bln };
}

export default async function BerandaPengasuh() {
  const { awal, akhir, dari, sampai } = bacaRentang({});
  const sekarang = new Date();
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
    prisma.pekanUjian.findFirst({ where: { selesai: { gte: sekarang } }, orderBy: { mulai: "asc" } }),
  ]);
  const r = ringkas(transaksi);
  const maksArus = Math.max(r.topup, r.ambil, 1);
  const maksKelas = Math.max(...perKelas.map((k) => k._count._all), 1);

  const ujianInfo = ujian ? (() => {
    const badge = bagianTanggalBadge(ujian.mulai);
    const diffHari = Math.ceil((new Date(ujian.mulai).getTime() - sekarang.getTime()) / 86400000);
    const berlangsung = new Date(ujian.mulai) <= sekarang && new Date(ujian.selesai) >= sekarang;
    return {
      ...badge,
      statusText: berlangsung ? "Sedang berlangsung" : diffHari <= 0 ? "Hari ini" : `${diffHari} hari lagi`,
    };
  })() : null;

  return (
    <>
      <div className="page-heading-desktop">
        <h1>Beranda Pengasuh</h1>
        <p className="sub">Gambaran umum santri, perizinan, dan keuangan.</p>
      </div>

      <RoleWidgetGrid
        rowHeight={215}
        widgets={[
          {
            id: "keputusan",
            size: "wide",
            variant: "hero",
            label: "Perlu keputusan",
            content: (
              <>
                <div className="role-widget-stack">
                  <div className="k">Perlu keputusan Anda</div>
                  <div className="n">{menunggu}</div>
                  <div className="d">{menunggu > 0 ? "izin pulang lebih dari 3 hari menunggu persetujuan" : "Tidak ada izin yang menunggu saat ini."}</div>
                </div>
                {menunggu > 0 && <Link className="emas-btn" href="/pengasuh/persetujuan">Tinjau sekarang</Link>}
              </>
            ),
          },
          {
            id: "santri",
            size: "sm",
            label: "Jumlah santri",
            content: (
              <div className="role-widget-stack">
                <div className="k">Jumlah santri</div>
                <div className="n">{total}</div>
                <div className="d">{putra} putra, {putri} putri</div>
              </div>
            ),
          },
          {
            id: "luar",
            size: "sm",
            label: "Di luar pondok",
            content: (
              <div className="role-widget-stack">
                <div className="k">Di luar pondok</div>
                <div className="n">{diLuar}</div>
                <div className="d">sedang izin keluar atau pulang</div>
              </div>
            ),
          },
          {
            id: "saldo",
            size: "wide",
            label: "Total saldo",
            content: (
              <>
                <div>
                  <div className="k">Total saldo seluruh santri</div>
                  <div className="n" style={{ fontSize: "1.85rem" }}>{rupiah(saldo._sum.saldo)}</div>
                  <div className="d" style={{ marginTop: ".15rem" }}>30 hari terakhir</div>
                </div>
                <div className="bar-list" style={{ marginTop: ".65rem" }}>
                  <div className="bar-row wide-val">
                    <span className="bar-label">Masuk</span>
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.round((r.topup / maksArus) * 100)}%` }} /></div>
                    <span className="bar-val">{rupiah(r.topup)}</span>
                  </div>
                  <div className="bar-row wide-val">
                    <span className="bar-label">Diambil</span>
                    <div className="bar-track"><div className="bar-fill gold" style={{ width: `${Math.round((r.ambil / maksArus) * 100)}%` }} /></div>
                    <span className="bar-val">{rupiah(r.ambil)}</span>
                  </div>
                </div>
              </>
            ),
          },
        ]}
      />

      <div className="cols">
        <div className="card">
          <h2>Jumlah santri per kelas</h2>
          <div className="bar-list">
            {perKelas.map((k, idx) => (
              <div className="bar-row" key={k.kelas}>
                <span className="bar-label">{k.kelas.toLowerCase().startsWith("kelas") ? k.kelas : `Kelas ${k.kelas}`}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.round((k._count._all / maksKelas) * 100)}%`,
                      animationDelay: `${idx * 60}ms`,
                    }}
                  />
                </div>
                <span className="bar-val">{k._count._all}</span>
              </div>
            ))}
            {perKelas.length === 0 && <p className="mute">Belum ada data kelas.</p>}
          </div>
        </div>

        <div style={{ display: "grid", gap: "1.1rem" }}>
          <div className="card">
            <h2>Ringkasan keuangan (30 hari terakhir)</h2>
            <table>
              <tbody>
                <tr><td>Total saldo seluruh santri</td><td className="kanan"><b>{rupiah(saldo._sum.saldo)}</b></td></tr>
                <tr><td>Uang saku masuk (setoran wali)</td><td className="kanan">{rupiah(r.topup)}</td></tr>
                <tr><td>Uang saku diambil santri</td><td className="kanan">{rupiah(r.ambil)}</td></tr>
              </tbody>
            </table>
            <p style={{ marginTop: ".95rem", marginBottom: 0 }}>
              <Link className="btn sec kecil" href={`/pengasuh/keuangan?dari=${dari}&sampai=${sampai}`}>Buka laporan lengkap</Link>
            </p>
          </div>

          <div className="card">
            <h2>Pekan ujian terdekat</h2>
            {ujian && ujianInfo ? (
              <div className="ujian-row">
                <div className="date-badge" aria-hidden="true">
                  <b>{ujianInfo.tgl}</b>
                  <small>{ujianInfo.bln}</small>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: ".96rem", color: "var(--teks)" }}>{ujian.nama}</div>
                  <div className="mute">{formatTanggalPanjangID(ujian.mulai)} &ndash; {formatTanggalPanjangID(ujian.selesai)}</div>
                  <span className="countdown-pill">{ujianInfo.statusText}</span>
                </div>
              </div>
            ) : (
              <p className="mute" style={{ marginBottom: 0 }}>Belum ada jadwal.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Poin pelanggaran tinggi</h2>
        {poinTinggi.length === 0 ? <p className="mute" style={{ marginBottom: 0 }}>Belum ada santri dengan poin 50 ke atas.</p> : (
          <div className="scroll">
            <table>
              <thead><tr><th>Santri</th><th>Poin</th><th>Tindak lanjut</th></tr></thead>
              <tbody>{poinTinggi.map((s) => (
                <tr key={s.id}>
                  <td><b>{s.nama}</b><div className="mute">NIS {s.nis}</div></td>
                  <td><PoinBadge poin={s.poin} /></td>
                  <td>{s.poin >= 100 ? "Dikeluarkan" : "Panggil orang tua"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
