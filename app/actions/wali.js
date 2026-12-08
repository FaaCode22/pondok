"use server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { go } from "@/lib/flash";
import { buatIzin } from "@/lib/izin";

const teks = (fd, k) => String(fd.get(k) ?? "").trim();

export async function ajukanIzin(_prev, fd) {
  const user = await requireRole("WALI");
  const santriId = Number(fd.get("santriId"));
  const back = `/wali/anak/${santriId}`;
  // pastikan santri ini memang anak dari wali yang login
  const santri = await prisma.santri.findFirst({ where: { id: santriId, waliId: user.id } });
  if (!santri) return { error: "Santri tidak ditemukan." };
  const r = await buatIzin({
    santri, jenis: teks(fd, "jenis"), mulaiStr: teks(fd, "mulai"), selesaiStr: teks(fd, "selesai"),
    alasan: teks(fd, "alasan"), penjemputId: teks(fd, "penjemputId") || null, user,
  });
  if (r.error) return { error: r.error };
  go(back, "Pengajuan terkirim, menunggu persetujuan petugas keamanan.");
}

export async function tandaiDibaca() {
  const user = await requireRole("WALI");
  await prisma.notifikasi.updateMany({ where: { userId: user.id, dibaca: false }, data: { dibaca: true } });
  go("/wali/notifikasi", "Semua notifikasi ditandai sudah dibaca.");
}
