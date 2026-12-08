"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { passwordAcak } from "@/lib/password";

const teks = (fd, k) => String(fd.get(k) ?? "").trim();
const PERAN = ["KEAMANAN", "BENDAHARA", "PENGASUH", "WALI"];
const PESAN_PASSWORD = "(catat sekarang, tidak akan ditampilkan lagi)";

export async function buatUser(_prev, fd) {
  await requireRole("KEAMANAN");
  const username = teks(fd, "username").toLowerCase();
  const nama = teks(fd, "nama");
  const role = teks(fd, "role");
  const phone = teks(fd, "phone");
  if (!PERAN.includes(role)) return { error: "Peran tidak valid." };
  if (!/^[a-z0-9._-]{4,30}$/.test(username)) return { error: "Username 4-30 karakter: huruf kecil, angka, titik, garis bawah, atau strip." };
  if (!nama) return { error: "Nama wajib diisi." };
  if (await prisma.user.findUnique({ where: { username } })) return { error: `Username "${username}" sudah dipakai.` };

  const pw = passwordAcak();
  await prisma.user.create({ data: { username, nama, role, phone: phone || null, passwordHash: await bcrypt.hash(pw, 10) } });
  revalidatePath("/keamanan/pengguna");
  return { ok: `Akun ${username} dibuat. Password sementara: ${pw} ${PESAN_PASSWORD}.` };
}

export async function resetPasswordUser(_prev, fd) {
  await requireRole("KEAMANAN");
  const id = Number(fd.get("userId"));
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) return { error: "Akun tidak ditemukan." };
  const pw = passwordAcak();
  await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(pw, 10) } });
  revalidatePath(`/keamanan/pengguna/${id}`);
  return { ok: `Password ${u.username} direset. Password baru: ${pw} ${PESAN_PASSWORD}. Minta pemilik akun menggantinya lewat menu Ubah password.` };
}

export async function ubahProfilUser(_prev, fd) {
  await requireRole("KEAMANAN");
  const id = Number(fd.get("userId"));
  const nama = teks(fd, "nama"), phone = teks(fd, "phone");
  if (!nama) return { error: "Nama wajib diisi." };
  await prisma.user.update({ where: { id }, data: { nama, phone: phone || null } });
  revalidatePath("/keamanan/pengguna");
  revalidatePath(`/keamanan/pengguna/${id}`);
  return { ok: "Profil diperbarui." };
}

export async function setAktifUser(_prev, fd) {
  const me = await requireRole("KEAMANAN");
  const id = Number(fd.get("userId"));
  const aktif = teks(fd, "aktif") === "1";
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) return { error: "Akun tidak ditemukan." };
  if (!aktif) {
    if (u.id === me.id) return { error: "Anda tidak dapat menonaktifkan akun Anda sendiri." };
    if (u.role === "KEAMANAN") {
      const lain = await prisma.user.count({ where: { role: "KEAMANAN", aktif: true, id: { not: u.id } } });
      if (lain === 0) return { error: "Tidak dapat menonaktifkan petugas keamanan aktif terakhir." };
    }
  }
  await prisma.user.update({ where: { id }, data: { aktif } });
  revalidatePath("/keamanan/pengguna");
  revalidatePath(`/keamanan/pengguna/${id}`);
  return { ok: aktif ? `Akun ${u.username} diaktifkan.` : `Akun ${u.username} dinonaktifkan dan tidak dapat login.` };
}
