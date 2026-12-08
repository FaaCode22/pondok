"use client";
import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";

function Tombol({ label, pendingLabel, disabled, kelas }) {
  const { pending } = useFormStatus();
  return (
    <button className={kelas || "btn"} type="submit" disabled={pending || disabled}>
      {pending ? pendingLabel || "Memproses..." : label}
    </button>
  );
}

// Form untuk server action yang mengembalikan { ok } atau { error }.
// - tombol nonaktif selama proses (mencegah klik dua kali)
// - seluruh kolom dikosongkan setelah berhasil (kecuali resetSetelahOk={false})
// - pesan hasil tampil di dalam form
export default function FormAksi({ action, label, pendingLabel, disabled = false, tombolNonaktif = false, kelas, resetSetelahOk = true, children }) {
  const [hasil, formAction] = useFormState(action, null);
  const ref = useRef(null);

  useEffect(() => {
    if (hasil?.ok && resetSetelahOk) ref.current?.reset();
  }, [hasil, resetSetelahOk]);

  return (
    <form ref={ref} action={formAction} className="f">
      {hasil?.ok && <div className="flash ok" role="status">{hasil.ok}</div>}
      {hasil?.error && <div className="flash err" role="alert">{hasil.error}</div>}
      <fieldset disabled={disabled} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: ".8rem", minWidth: 0 }}>
        {children}
      </fieldset>
      <Tombol label={label} pendingLabel={pendingLabel} disabled={disabled || tombolNonaktif} kelas={kelas} />
    </form>
  );
}
