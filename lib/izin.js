// Logika izin dipakai bersama oleh Keamanan, Wali, dan Pengasuh.
// Setiap fungsi mengembalikan { ok: "pesan" } atau { error: "pesan" }.
import { prisma } from "./db";
import { parseWIB, fmt, fmtTgl, durasiTeks } from "./time";
import { notify } from "./notify";
import {
  MAX_KELUAR_MENIT, MAX_PULANG_HARI, POIN_PANGGIL_ORTU, POIN_KELUAR,
  hitungHari, hitungPoinTelat, cariPekanUjian,
} from "./rules";

const LABEL = { KELUAR: "izin keluar", PULANG: "izin pulang", BEROBAT: "izin berobat" };

function pesanUjian(uj) {
  return `Izin pulang tidak dapat dibuat/disetujui karena bertepatan dengan pekan ujian "${uj.nama}" (${fmtTgl(uj.mulai)} - ${fmtTgl(uj.selesai)}).`;
}

export async function buatIzin({ santri, jenis, mulaiStr, selesaiStr, alasan, penjemputId, user }) {
  const dibuatWali = user.role === "WALI";
  if (!LABEL[jenis]) return { error: "Jenis izin tidak valid." };
  if (jenis === "KELUAR" && dibuatWali) return { error: "Izin keluar hanya dapat dibuat oleh petugas keamanan." };
  if (!santri.aktif) return { error: "Santri sudah tidak aktif." };
  if (!alasan || !alasan.trim()) return { error: "Alasan izin wajib diisi." };

  const mulai = parseWIB(mulaiStr);
  const selesai = parseWIB(selesaiStr);
  if (!mulai || !selesai) return { error: "Tanggal dan jam mulai/selesai wajib diisi." };
  if (selesai <= mulai) return { error: "Waktu selesai harus setelah waktu mulai." };

  const masihDiLuar = await prisma.izin.findFirst({
    where: { santriId: santri.id, keluarAt: { not: null }, kembaliAt: null },
  });
  if (masihDiLuar) return { error: "Santri sedang berada di luar pondok dan belum dicatat kembali." };

  let status = dibuatWali ? "DIAJUKAN" : "DISETUJUI";
  let pjId = null;

  if (jenis === "KELUAR") {
    const menit = Math.round((selesai - mulai) / 60000);
    if (menit > MAX_KELUAR_MENIT) {
      return { error: `Izin keluar maksimal 3 jam. Durasi yang diminta: ${durasiTeks(menit)}.` };
    }
  }

  if (jenis === "PULANG") {
    const uj = await cariPekanUjian(mulai, selesai);
    if (uj) return { error: pesanUjian(uj) };

    if (santri.gender === "P") {
      if (!penjemputId) return { error: "Santriwati wajib memilih penjemput dari daftar penjemput terdaftar." };
      const pj = await prisma.penjemput.findFirst({ where: { id: Number(penjemputId), santriId: santri.id } });
      if (!pj) return { error: "Penjemput tidak terdaftar untuk santriwati ini." };
      pjId = pj.id;
    }
    // santri putra tidak memakai fitur penjemput

    if (!dibuatWali && hitungHari(mulai, selesai) > MAX_PULANG_HARI) status = "MENUNGGU_PENGASUH";
  }

  const izin = await prisma.izin.create({
    data: {
      santriId: santri.id, jenis, mulai, selesai, alasan: alasan.trim(),
      status, dibuatOlehId: user.id, penjemputId: pjId,
    },
  });

  if (dibuatWali) {
    await notify(santri.waliId, "Pengajuan izin diterima", `Pengajuan ${LABEL[jenis]} untuk ${santri.nama} (${fmt(mulai)} s/d ${fmt(selesai)}) menunggu persetujuan petugas keamanan.`);
  } else {
    const tambahan = status === "MENUNGGU_PENGASUH" ? " Karena lebih dari 3 hari, menunggu persetujuan pengasuh." : "";
    await notify(santri.waliId, "Izin dicatat", `${LABEL[jenis]} untuk ${santri.nama} dicatat: ${fmt(mulai)} s/d ${fmt(selesai)}.${tambahan}`);
  }
  return { ok: `${LABEL[jenis]} berhasil dibuat.`, izin };
}

// Petugas keamanan menyetujui pengajuan dari wali
export async function setujuiKeamanan(id) {
  const izin = await prisma.izin.findUnique({ where: { id }, include: { santri: true } });
  if (!izin) return { error: "Izin tidak ditemukan." };
  if (izin.status !== "DIAJUKAN") return { error: "Izin ini tidak sedang menunggu persetujuan keamanan." };

  if (izin.jenis === "PULANG") {
    const uj = await cariPekanUjian(izin.mulai, izin.selesai);
    if (uj) return { error: pesanUjian(uj) };
  }
  const butuhPengasuh = izin.jenis === "PULANG" && hitungHari(izin.mulai, izin.selesai) > MAX_PULANG_HARI;
  const status = butuhPengasuh ? "MENUNGGU_PENGASUH" : "DISETUJUI";
  await prisma.izin.update({ where: { id }, data: { status } });
  await notify(
    izin.santri.waliId,
    butuhPengasuh ? "Izin diteruskan ke pengasuh" : "Izin disetujui",
    butuhPengasuh
      ? `Izin pulang ${izin.santri.nama} lebih dari 3 hari, sehingga diteruskan ke pengasuh untuk persetujuan.`
      : `${LABEL[izin.jenis]} ${izin.santri.nama} disetujui (${fmt(izin.mulai)} s/d ${fmt(izin.selesai)}).`
  );
  return { ok: butuhPengasuh ? "Disetujui keamanan, diteruskan ke pengasuh." : "Izin disetujui." };
}

export async function setujuiPengasuh(id) {
  const izin = await prisma.izin.findUnique({ where: { id }, include: { santri: true } });
  if (!izin) return { error: "Izin tidak ditemukan." };
  if (izin.status !== "MENUNGGU_PENGASUH") return { error: "Izin ini tidak sedang menunggu pengasuh." };
  const uj = await cariPekanUjian(izin.mulai, izin.selesai);
  if (uj) return { error: pesanUjian(uj) };
  await prisma.izin.update({ where: { id }, data: { status: "DISETUJUI" } });
  await notify(izin.santri.waliId, "Izin pulang disetujui pengasuh", `Izin pulang ${izin.santri.nama} (${fmt(izin.mulai)} s/d ${fmt(izin.selesai)}) disetujui pengasuh.`);
  return { ok: "Izin disetujui." };
}

// peran: "KEAMANAN" menolak status DIAJUKAN, "PENGASUH" menolak MENUNGGU_PENGASUH
export async function tolakIzin(id, peran, catatan) {
  const izin = await prisma.izin.findUnique({ where: { id }, include: { santri: true } });
  if (!izin) return { error: "Izin tidak ditemukan." };
  const statusDiharapkan = peran === "PENGASUH" ? "MENUNGGU_PENGASUH" : "DIAJUKAN";
  if (izin.status !== statusDiharapkan) return { error: "Status izin tidak sesuai untuk ditolak." };
  if (peran === "PENGASUH" && !(catatan || "").trim()) return { error: "Alasan penolakan wajib diisi agar dapat disampaikan kepada wali santri." };
  await prisma.izin.update({ where: { id }, data: { status: "DITOLAK", catatan: catatan || null, ditolakOleh: peran === "PENGASUH" ? "PENGASUH" : "KEAMANAN" } });
  const oleh = peran === "PENGASUH" ? "pengasuh" : "petugas keamanan";
  await notify(izin.santri.waliId, "Izin ditolak", `${LABEL[izin.jenis]} ${izin.santri.nama} ditolak ${oleh}.${catatan ? " Catatan: " + catatan : ""}`);
  return { ok: "Izin ditolak." };
}

export async function catatKeluar(id) {
  const izin = await prisma.izin.findUnique({ where: { id }, include: { santri: true, penjemput: true } });
  if (!izin) return { error: "Izin tidak ditemukan." };
  if (izin.status !== "DISETUJUI") return { error: "Hanya izin berstatus disetujui yang dapat dicatat keluar." };
  if (izin.keluarAt) return { error: "Santri sudah dicatat keluar." };
  const sekarang = new Date();
  await prisma.izin.update({ where: { id }, data: { keluarAt: sekarang } });
  const pj = izin.penjemput ? ` Dijemput oleh ${izin.penjemput.nama} (${izin.penjemput.hubungan}).` : "";
  await notify(izin.santri.waliId, "Santri keluar pondok", `${izin.santri.nama} tercatat keluar pondok pada ${fmt(sekarang)} (${LABEL[izin.jenis]}). Batas kembali: ${fmt(izin.selesai)}.${pj}`);
  return { ok: `${izin.santri.nama} dicatat keluar.` };
}

export async function catatKembali(id) {
  const izin = await prisma.izin.findUnique({ where: { id }, include: { santri: true } });
  if (!izin) return { error: "Izin tidak ditemukan." };
  if (!izin.keluarAt) return { error: "Santri belum dicatat keluar." };
  if (izin.kembaliAt) return { error: "Santri sudah dicatat kembali." };

  const sekarang = new Date();
  const telatMenit = Math.max(0, Math.round((sekarang - izin.selesai) / 60000));
  // izin berobat tidak dikenai poin keterlambatan
  const { poin, kategori } = izin.jenis === "BEROBAT" ? { poin: 0, kategori: "Berobat (bebas)" } : hitungPoinTelat(telatMenit);

  let poinBaru = izin.santri.poin;
  await prisma.$transaction(async (tx) => {
    await tx.izin.update({ where: { id }, data: { kembaliAt: sekarang, telatMenit, status: "SELESAI" } });
    if (poin > 0) {
      const s = await tx.santri.update({ where: { id: izin.santriId }, data: { poin: { increment: poin } } });
      poinBaru = s.poin;
      await tx.poinLog.create({ data: { santriId: izin.santriId, izinId: id, poin, alasan: `${kategori} (${durasiTeks(telatMenit)}) - ${LABEL[izin.jenis]}` } });
    }
  });

  const w = izin.santri.waliId;
  let isi = `${izin.santri.nama} kembali ke pondok pada ${fmt(sekarang)}.`;
  if (telatMenit > 0 && izin.jenis !== "BEROBAT") {
    isi += ` Terlambat ${durasiTeks(telatMenit)}: ${poin > 0 ? `+${poin} poin pelanggaran (total ${poinBaru})` : "mendapat teguran (tanpa poin)"}.`;
  }
  await notify(w, "Santri kembali ke pondok", isi);

  // peringatan saat poin melewati ambang
  const sebelum = izin.santri.poin;
  if (sebelum < POIN_KELUAR && poinBaru >= POIN_KELUAR) {
    await notify(w, "PERINGATAN: batas poin tercapai", `Poin pelanggaran ${izin.santri.nama} mencapai ${poinBaru}. Sesuai aturan, santri dapat dikeluarkan dari pondok.`);
  } else if (sebelum < POIN_PANGGIL_ORTU && poinBaru >= POIN_PANGGIL_ORTU) {
    await notify(w, "Panggilan orang tua", `Poin pelanggaran ${izin.santri.nama} mencapai ${poinBaru}. Orang tua/wali dimohon hadir ke pondok.`);
  }

  return { ok: `${izin.santri.nama} dicatat kembali.${telatMenit > 0 && izin.jenis !== "BEROBAT" ? ` Terlambat ${durasiTeks(telatMenit)} (${poin > 0 ? "+" + poin + " poin" : "teguran"}).` : ""}` };
}
