"use client";
import { useState } from "react";
import FormAksi from "./FormAksi";

const MAX_KELUAR_MENIT = 180;
const MAX_PULANG_HARI = 3;

const parse = (v) => (v ? new Date(`${v}:00+07:00`) : null); // input datetime-local dianggap WIB
const fmtTgl = (iso) => new Date(iso).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "short", year: "numeric" });

function teksDurasi(menit) {
  const h = Math.floor(menit / 1440), j = Math.floor((menit % 1440) / 60), m = menit % 60;
  const p = [];
  if (h) p.push(`${h} hari`);
  if (j) p.push(`${j} jam`);
  if (m || p.length === 0) p.push(`${m} menit`);
  return p.join(" ");
}

// Form izin bersama (petugas keamanan dan wali). Lama izin dihitung langsung saat tanggal/jam diisi.
export default function FormIzin({ action, hiddenFields = {}, gender, penjemput = [], ujian = [], sedangUjian = false, jenisList, label = "Simpan izin" }) {
  const pertama = jenisList.find((j) => !(j.value === "PULANG" && sedangUjian))?.value || jenisList[0].value;
  const [jenis, setJenis] = useState(jenisList.some((j) => j.value === "KELUAR") ? "KELUAR" : pertama);
  const [mulai, setMulai] = useState("");
  const [selesai, setSelesai] = useState("");

  const a = parse(mulai), b = parse(selesai);
  const lengkap = a && b && !isNaN(a) && !isNaN(b);
  const menit = lengkap ? Math.round((b - a) / 60000) : null;
  const hari = menit > 0 ? Math.max(1, Math.ceil(menit / 1440)) : 0;
  const salah = lengkap && menit <= 0;
  const irisan = lengkap && !salah && jenis === "PULANG" ? ujian.find((u) => new Date(u.mulai) <= b && new Date(u.selesai) >= a) : null;

  let peringatan = null;
  if (salah) peringatan = "Waktu selesai harus setelah waktu mulai.";
  else if (irisan) peringatan = `Bertepatan dengan pekan ujian "${irisan.nama}" (${fmtTgl(irisan.mulai)} - ${fmtTgl(irisan.selesai)}). Izin pulang tidak dapat dibuat.`;
  else if (lengkap && jenis === "KELUAR" && menit > MAX_KELUAR_MENIT) peringatan = "Izin keluar maksimal 3 jam.";

  const info = lengkap && !salah && !peringatan && jenis === "PULANG" && hari > MAX_PULANG_HARI
    ? "Lebih dari 3 hari: setelah dicatat, izin menunggu persetujuan pengasuh." : null;

  const blokir = !!peringatan;
  const perluPenjemput = gender === "P" && jenis === "PULANG";

  return (
    <>
      {sedangUjian && <div className="banner">Sedang pekan ujian: izin pulang dinonaktifkan.</div>}
      <FormAksi action={action} label={label} pendingLabel="Menyimpan..." tombolNonaktif={blokir} resetSetelahOk={false}>
        {Object.entries(hiddenFields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <label>Jenis izin
          <select name="jenis" required value={jenis} onChange={(e) => setJenis(e.target.value)}>
            {jenisList.map((j) => (
              <option key={j.value} value={j.value} disabled={j.value === "PULANG" && sedangUjian}>
                {j.label}{j.value === "PULANG" && sedangUjian ? " - tidak tersedia saat pekan ujian" : ""}
              </option>
            ))}
          </select>
        </label>
        <div className="row2">
          <label>Dari (tanggal & jam)<input type="datetime-local" name="mulai" required value={mulai} onChange={(e) => setMulai(e.target.value)} /></label>
          <label>Sampai (tanggal & jam)<input type="datetime-local" name="selesai" required value={selesai} onChange={(e) => setSelesai(e.target.value)} /></label>
        </div>

        {lengkap && !salah && (
          <div className={`banner ${blokir ? "err" : ""}`} aria-live="polite">
            <b>Lama izin: {teksDurasi(menit)}</b>{jenis === "PULANG" ? ` (dihitung ${hari} hari)` : ""}
            {info && <div>{info}</div>}
          </div>
        )}
        {peringatan && <div className="flash err" role="alert">{peringatan}</div>}

        <label>Alasan<textarea name="alasan" rows={2} required /></label>
        {gender === "P" && (
          <label>Penjemput {perluPenjemput ? "(wajib untuk izin pulang santriwati)" : "(hanya untuk izin pulang)"}
            <select name="penjemputId" defaultValue="" required={perluPenjemput} disabled={!perluPenjemput}>
              <option value="">- pilih penjemput terdaftar -</option>
              {penjemput.map((p) => <option key={p.id} value={p.id}>{p.nama} ({p.hubungan})</option>)}
            </select>
          </label>
        )}
      </FormAksi>
    </>
  );
}
