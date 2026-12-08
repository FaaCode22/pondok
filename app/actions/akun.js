"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { go } from "@/lib/flash";

// Ubah password milik sendiri (semua peran)
export async function ubahPassword(fd) {
  const s = await getSession();
  if (!s) redirect("/login");

  const lama = String(fd.get("lama") || "");
  const baru = String(fd.get("baru") || "");
  const konfirmasi = String(fd.get("konfirmasi") || "");

  if (baru.length < 8) go("/akun", "Password baru minimal 8 karakter.", "err");
  if (baru !== konfirmasi) go("/akun", "Konfirmasi password tidak sama dengan password baru.", "err");
  if (baru === lama) go("/akun", "Password baru harus berbeda dari password lama.", "err");

  const user = await prisma.user.findUnique({ where: { id: s.id } });
  const cocok = user ? await bcrypt.compare(lama, user.passwordHash) : false;
  if (!cocok) go("/akun", "Password lama salah.", "err");

  await prisma.user.update({ where: { id: s.id }, data: { passwordHash: await bcrypt.hash(baru, 10) } });
  go("/akun", "Password berhasil diubah. Gunakan password baru saat login berikutnya.");
}
