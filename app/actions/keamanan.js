"use server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { go } from "@/lib/flash";
import { awalHariWIB, akhirHariWIB } from "@/lib/time";
import { passwordAcak } from "@/lib/password";
import { POIN_PANGGIL_ORTU } from "@/lib/rules";
import { buatIzin, setujuiKeamanan, tolakIzin, catatKeluar, catatKembali } from "@/lib/izin";

const teks = (fd, k) => String(fd.get(k) ?? "").trim();

// ---------- Tahun ajaran ----------
export async function tambahTahunAjaran(fd) {
  await requireRole("KEAMANAN");
  const nama = teks(fd, "nama");
  if (!/^\d{4}\/\d{4}$/.test(nama)) go("/keamanan/santri", "Format tahun ajaran harus seperti 2026/2027.", "err");
  const ada = await prisma.tahunAjaran.findUnique({ where: { nama } });
  if (ada) go("/keamanan/santri", "Tahun ajaran sudah ada.", "err");
  await prisma.tahunAjaran.create({ data: { nama, aktif: false } });
  go("/keamanan/santri", `Tahun ajaran ${nama} ditambahkan.`);
}

export async function aktifkanTahunAjaran(fd) {
  await requireRole("KEAMANAN");
  const id = Number(fd.get("id"));
  await prisma.$transaction([
    prisma.tahunAjaran.updateMany({ data: { aktif: false } }),
    prisma.tahunAjaran.update({ where: { id }, data: { aktif: true } }),
  ]);
  go("/keamanan/santri", "Tahun ajaran aktif diperbarui.");
}

// ---------- Data santri ----------
export async function tambahSantri(_prev, fd) {
  await requireRole("KEAMANAN");
  const nis = teks(fd, "nis"), nama = teks(fd, "nama"), gender = teks(fd, "gender"), kelas = teks(fd, "kelas");
  const tahunAjaranId = Number(fd.get("tahunAjaranId"));
  const waliUsername = teks(fd, "waliUsername");
  const waliNama = teks(fd, "waliNama"), waliPhone = teks(fd, "waliPhone");

  if (!nis || !nama || !kelas || !["L", "P"].includes(gender) || !tahunAjaranId) {
    return { error: "NIS, nama, jenis kelamin, kelas, dan tahun ajaran wajib diisi." };
  }
  if (await prisma.santri.findUnique({ where: { nis } })) return { error: `NIS ${nis} sudah terdaftar.` };

  // penjemput hanya untuk santriwati; minimal satu wajib
  let penjemput = [];
  if (gender === "P") {
    const n = fd.getAll("pjNama"), h = fd.getAll("pjHubungan"), t = fd.getAll("pjPhone");
    for (let i = 0; i < n.length; i++) {
      const pn = String(n[i] || "").trim(), ph = String(h[i] || "").trim(), pt = String(t[i] || "").trim();
      if (!pn && !ph && !pt) continue;
      if (!pn || !ph) return { error: `Penjemput baris ${i + 1}: nama dan hubungan wajib diisi.` };
      penjemput.push({ nama: pn, hubungan: ph, phone: pt || null });
    }
    if (penjemput.length === 0) return { error: "Santriwati wajib memiliki minimal 1 penjemput terdaftar." };
  }

  let waliId, infoWali = "";
  if (waliUsername) {
    const w = await prisma.user.findFirst({ where: { username: waliUsername, role: "WALI" } });
    if (!w) return { error: `Wali dengan username "${waliUsername}" tidak ditemukan.` };
    waliId = w.id;
  } else {
    if (!waliNama || !waliPhone) return { error: "Pilih wali yang sudah ada, atau isi nama dan nomor HP wali baru." };
    const username = "wali" + nis;
    if (await prisma.user.findUnique({ where: { username } })) return { error: `Username ${username} sudah dipakai. Pilih wali yang sudah ada.` };
    const pw = passwordAcak();
    const w = await prisma.user.create({ data: { username, passwordHash: await bcrypt.hash(pw, 10), nama: waliNama, phone: waliPhone, role: "WALI" } });
    waliId = w.id;
    infoWali = ` Akun wali baru: username ${username}, password sementara ${pw} (catat sekarang, tidak ditampilkan lagi).`;
  }

  const s = await prisma.santri.create({
    data: { nis, nama, gender, kelas, tahunAjaranId, waliId, ...(penjemput.length && { penjemput: { create: penjemput } }) },
  });
  go(`/keamanan/santri/${s.id}`, `Santri ${nama} ditambahkan.${infoWali}`);
}

export async function tambahPenjemput(fd) {
  await requireRole("KEAMANAN");
  const santriId = Number(fd.get("santriId"));
  const nama = teks(fd, "nama"), hubungan = teks(fd, "hubungan"), phone = teks(fd, "phone");
  const back = `/keamanan/santri/${santriId}`;
  if (!nama || !hubungan) go(back, "Nama dan hubungan penjemput wajib diisi.", "err");
  const sant = await prisma.santri.findUnique({ where: { id: santriId } });
  if (!sant || sant.gender !== "P") go(back, "Fitur penjemput hanya untuk santriwati.", "err");
  await prisma.penjemput.create({ data: { santriId, nama, hubungan, phone: phone || null } });
  go(back, "Penjemput ditambahkan.");
}

export async function hapusPenjemput(fd) {
  await requireRole("KEAMANAN");
  const id = Number(fd.get("id")), santriId = Number(fd.get("santriId"));
  const back = `/keamanan/santri/${santriId}`;
  const sant = await prisma.santri.findUnique({ where: { id: santriId }, include: { _count: { select: { penjemput: true } } } });
  if (sant?.gender === "P" && sant._count.penjemput <= 1) go(back, "Santriwati harus memiliki minimal 1 penjemput. Tambahkan penjemput lain sebelum menghapus yang ini.", "err");
  const dipakai = await prisma.izin.count({ where: { penjemputId: id, status: { in: ["DIAJUKAN", "MENUNGGU_PENGASUH", "DISETUJUI"] } } });
  if (dipakai) go(back, "Penjemput masih dipakai pada izin yang berjalan, tidak dapat dihapus.", "err");
  await prisma.izin.updateMany({ where: { penjemputId: id }, data: { penjemputId: null } });
  await prisma.penjemput.delete({ where: { id } });
  go(back, "Penjemput dihapus.");
}

// ---------- Izin ----------
export async function buatIzinKeamanan(_prev, fd) {
  const user = await requireRole("KEAMANAN");
  const nis = teks(fd, "nis");
  const santri = await prisma.santri.findUnique({ where: { nis } });
  if (!santri) return { error: "Santri tidak ditemukan." };
  const r = await buatIzin({
    santri, jenis: teks(fd, "jenis"), mulaiStr: teks(fd, "mulai"), selesaiStr: teks(fd, "selesai"),
    alasan: teks(fd, "alasan"), penjemputId: teks(fd, "penjemputId") || null, user,
  });
  if (r.error) return { error: r.error };
  go("/keamanan/izin", r.ok);
}

export async function aksiIzinKeamanan(fd) {
  await requireRole("KEAMANAN");
  const id = Number(fd.get("id"));
  const aksi = teks(fd, "aksi");
  let r;
  if (aksi === "setuju") r = await setujuiKeamanan(id);
  else if (aksi === "tolak") r = await tolakIzin(id, "KEAMANAN", teks(fd, "catatan"));
  else if (aksi === "keluar") r = await catatKeluar(id);
  else if (aksi === "kembali") r = await catatKembali(id);
  else r = { error: "Aksi tidak dikenal." };
  go("/keamanan/izin", r.error || r.ok, r.error ? "err" : "ok");
}

// ---------- Pekan ujian ----------
export async function tambahUjian(fd) {
  await requireRole("KEAMANAN");
  const nama = teks(fd, "nama");
  const tahunAjaranId = Number(fd.get("tahunAjaranId"));
  const mulai = awalHariWIB(teks(fd, "mulai"));
  const selesai = akhirHariWIB(teks(fd, "selesai"));
  if (!nama || !tahunAjaranId || !mulai || !selesai) go("/keamanan/ujian", "Jenis ujian, tahun ajaran, dan tanggal wajib diisi.", "err");
  if (selesai < mulai) go("/keamanan/ujian", "Tanggal selesai tidak boleh sebelum tanggal mulai.", "err");
  await prisma.pekanUjian.create({ data: { nama, tahunAjaranId, mulai, selesai } });

  // izin pulang yang sudah disetujui/diajukan dan bertabrakan diberi tahu ke keamanan
  const bentrok = await prisma.izin.count({
    where: { jenis: "PULANG", status: { in: ["DIAJUKAN", "MENUNGGU_PENGASUH", "DISETUJUI"] }, mulai: { lte: selesai }, selesai: { gte: mulai }, keluarAt: null },
  });
  go("/keamanan/ujian", bentrok
    ? `Pekan ujian disimpan. Perhatian: ${bentrok} izin pulang yang sudah ada bertabrakan, mohon ditinjau di halaman Izin.`
    : "Pekan ujian disimpan. Izin pulang pada rentang ini otomatis diblokir.");
}

export async function hapusUjian(fd) {
  await requireRole("KEAMANAN");
  await prisma.pekanUjian.delete({ where: { id: Number(fd.get("id")) } });
  go("/keamanan/ujian", "Pekan ujian dihapus.");
}

// ---------- Pemanggilan orang tua (poin >= 50) ----------
export async function tandaiPemanggilan(fd) {
  const user = await requireRole("KEAMANAN");
  const santriId = Number(fd.get("santriId"));
  const back = `/keamanan/santri/${santriId}`;
  const s = await prisma.santri.findUnique({ where: { id: santriId } });
  if (!s) go("/keamanan/santri", "Santri tidak ditemukan.", "err");
  if (s.poin < POIN_PANGGIL_ORTU) go(back, "Poin santri belum mencapai batas pemanggilan.", "err");
  await prisma.pemanggilanOrtu.create({ data: { santriId, poin: s.poin, petugasId: user.id } });
  go(back, "Tercatat: orang tua sudah dihubungi.");
}

// Tandai pesan WhatsApp penolakan pengasuh sudah dikirim ke wali
export async function tandaiWaDikirim(fd) {
  await requireRole("KEAMANAN");
  await prisma.izin.update({ where: { id: Number(fd.get("id")) }, data: { waDikirim: true } });
  go("/keamanan/izin?status=DITOLAK", "Ditandai: pesan WhatsApp sudah dikirim ke wali.");
}
