"use client";
export default function PrintButton({ label = "Cetak surat" }) {
  return <button type="button" className="btn" onClick={() => window.print()}>{label}</button>;
}
