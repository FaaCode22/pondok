import { redirect } from "next/navigation";

// Pindah halaman sambil membawa pesan sukses/gagal (ditampilkan oleh komponen <Flash />)
export function go(path, msg, type = "ok") {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}msg=${encodeURIComponent(msg)}&type=${type}`);
}
