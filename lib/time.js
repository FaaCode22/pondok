// Semua logika waktu memakai WIB (Asia/Jakarta), apa pun zona waktu server (Vercel = UTC).
const TZ = "Asia/Jakarta";

// "2026-03-01T14:30" (dari input datetime-local) -> Date, ditafsirkan sebagai WIB
export function parseWIB(str) {
  if (!str) return null;
  const s = str.length === 16 ? `${str}:00+07:00` : `${str}+07:00`;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

// "2026-03-01" -> awal hari WIB / akhir hari WIB
export function awalHariWIB(ymd) {
  const d = new Date(`${ymd}T00:00:00+07:00`);
  return isNaN(d.getTime()) ? null : d;
}
export function akhirHariWIB(ymd) {
  const d = new Date(`${ymd}T23:59:59+07:00`);
  return isNaN(d.getTime()) ? null : d;
}

export function bagianWIB(date = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const o = {};
  f.formatToParts(date).forEach((p) => (o[p.type] = p.value));
  if (o.hour === "24") o.hour = "00";
  return { ymd: `${o.year}-${o.month}-${o.day}`, hour: Number(o.hour), minute: Number(o.minute) };
}

export function fmt(date) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, dateStyle: "medium", timeStyle: "short" }).format(new Date(date)) + " WIB";
}

export function fmtTgl(date) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, dateStyle: "medium" }).format(new Date(date));
}

export function fmtTglPanjang(date) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, dateStyle: "full" }).format(new Date(date));
}

export const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export function durasiTeks(menit) {
  if (menit < 60) return `${menit} menit`;
  const j = Math.floor(menit / 60), m = menit % 60;
  return m ? `${j} jam ${m} menit` : `${j} jam`;
}

// nomor HP Indonesia -> tautan WhatsApp dengan pesan terisi
export function waLink(phone, text) {
  let p = String(phone || "").replace(/\D/g, "");
  if (p.startsWith("0")) p = "62" + p.slice(1);
  return `https://wa.me/${p}?text=${encodeURIComponent(text)}`;
}
