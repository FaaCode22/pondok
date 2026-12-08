"use client";
import { useState } from "react";
import FormAksi from "./FormAksi";

// Pendaftaran santri dalam satu form. Untuk santriwati, daftar penjemput (minimal 1) diisi di sini juga.
export default function FormSantri({ action, tahunAjaran, aktifId, waliList }) {
  const [gender, setGender] = useState("");
  const [baris, setBaris] = useState([0]);
  const [kunci, setKunci] = useState(1);

  const tambah = () => { setBaris((b) => [...b, kunci]); setKunci((k) => k + 1); };
  const hapus = (k) => setBaris((b) => (b.length > 1 ? b.filter((x) => x !== k) : b));

  return (
    <FormAksi action={action} label="Simpan santri" pendingLabel="Menyimpan...">
      <div className="row2">
        <label>NIS<input name="nis" required /></label>
        <label>Kelas<input name="kelas" required placeholder="mis. 2A" /></label>
      </div>
      <label>Nama lengkap<input name="nama" required /></label>
      <div className="row2">
        <label>Jenis kelamin
          <select name="gender" required value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="" disabled>Pilih</option>
            <option value="L">Putra</option>
            <option value="P">Putri</option>
          </select>
        </label>
        <label>Tahun ajaran
          <select name="tahunAjaranId" required defaultValue={aktifId || ""}>
            {tahunAjaran.map((t) => <option key={t.id} value={t.id}>{t.nama}{t.aktif ? " (aktif)" : ""}</option>)}
          </select>
        </label>
      </div>
      <label>Wali yang sudah terdaftar (username)
        <input name="waliUsername" list="daftar-wali" placeholder="Kosongkan jika wali baru" />
        <datalist id="daftar-wali">
          {waliList.map((w) => <option key={w.username} value={w.username}>{w.nama}</option>)}
        </datalist>
      </label>
      <div className="row2">
        <label>Atau wali baru: nama<input name="waliNama" /></label>
        <label>No. HP/WhatsApp wali<input name="waliPhone" placeholder="08xxxxxxxxxx" /></label>
      </div>

      {gender === "P" && (
        <div className="banner" style={{ display: "grid", gap: ".6rem" }}>
          <b>Penjemput santriwati (minimal 1)</b>
          <span className="mute">Santriwati hanya boleh dijemput oleh nama yang terdaftar di sini (boleh keluarga).</span>
          {baris.map((k, idx) => (
            <div key={k} style={{ display: "grid", gap: ".4rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,150px),1fr))", alignItems: "end" }}>
              <label>Nama penjemput<input name="pjNama" required={idx === 0} /></label>
              <label>Hubungan<input name="pjHubungan" required={idx === 0} placeholder="Ayah / Ibu / Kakak" /></label>
              <label>No. HP (opsional)<input name="pjPhone" /></label>
              {baris.length > 1 && <button type="button" className="btn bahaya kecil" onClick={() => hapus(k)}>Hapus</button>}
            </div>
          ))}
          <div><button type="button" className="btn sec kecil" onClick={tambah}>+ Tambah penjemput</button></div>
        </div>
      )}
      {gender === "L" && <p className="mute">Santri putra tidak memerlukan data penjemput.</p>}
    </FormAksi>
  );
}
