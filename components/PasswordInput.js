"use client";
import { useState } from "react";

// Kolom password dengan tombol ikon mata (tampilkan / sembunyikan)
export default function PasswordInput(props) {
  const [tampil, setTampil] = useState(false);
  return (
    <div className="pw">
      <input {...props} type={tampil ? "text" : "password"} />
      <button type="button" className="pw-toggle" onClick={() => setTampil(!tampil)} aria-label={tampil ? "Sembunyikan password" : "Tampilkan password"} aria-pressed={tampil} title={tampil ? "Sembunyikan password" : "Tampilkan password"}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {tampil ? (
            <>
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
              <path d="M1 1l22 22" />
            </>
          ) : (
            <>
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}
