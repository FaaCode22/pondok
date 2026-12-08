// Komponen kecil bersama (server components)

export function Flash({ searchParams }) {
  const msg = searchParams?.msg;
  if (!msg) return null;
  const err = searchParams?.type === "err";
  return <div className={`flash ${err ? "err" : "ok"}`} role="status">{msg}</div>;
}

export function StatusBadge({ status }) {
  const map = {
    DIAJUKAN: ["warn", "Menunggu keamanan"],
    MENUNGGU_PENGASUH: ["info", "Menunggu pengasuh"],
    DISETUJUI: ["ok", "Disetujui"],
    DITOLAK: ["err", "Ditolak"],
    SELESAI: ["", "Selesai"],
  };
  const [cls, label] = map[status] || ["", status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function JenisBadge({ jenis }) {
  const map = { KELUAR: "Keluar", PULANG: "Pulang", BEROBAT: "Berobat" };
  return <span className="badge">{map[jenis] || jenis}</span>;
}

export function PoinBadge({ poin }) {
  const cls = poin >= 100 ? "err" : poin >= 50 ? "warn" : "ok";
  return <span className={`badge ${cls}`}>{poin} poin</span>;
}

// Input NIS dengan saran daftar santri (datalist). Server mencari santri berdasarkan NIS.
export function SantriPicker({ santri, name = "nis", defaultValue = "", id = "daftar-santri" }) {
  return (
    <>
      <input name={name} list={id} defaultValue={defaultValue} placeholder="Ketik NIS atau nama santri" autoComplete="off" required />
      <datalist id={id}>
        {santri.map((s) => (
          <option key={s.id} value={s.nis}>{`${s.nama} (${s.gender === "L" ? "putra" : "putri"}, ${s.kelas})`}</option>
        ))}
      </datalist>
    </>
  );
}
