"use server";
import { requireRole } from "@/lib/auth";
import { go } from "@/lib/flash";
import { setujuiPengasuh, tolakIzin } from "@/lib/izin";

// Berhasil -> kembali ke daftar. Gagal (mis. alasan kosong) -> tetap di halaman detail.
export async function aksiIzinPengasuh(fd) {
  await requireRole("PENGASUH");
  const id = Number(fd.get("id"));
  const aksi = String(fd.get("aksi") || "");
  const catatan = String(fd.get("catatan") || "").trim();
  const r = aksi === "setuju" ? await setujuiPengasuh(id) : await tolakIzin(id, "PENGASUH", catatan);
  if (r.error) go(`/pengasuh/persetujuan/${id}`, r.error, "err");
  go("/pengasuh/persetujuan", r.ok, "ok");
}
