"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { awalHariWIB, bagianWIB, rupiah } from "@/lib/time";
import { BATAS_AMBIL_HARIAN, jendelaAmbilTerbuka } from "@/lib/rules";

const teks = (fd, k) => String(fd.get(k) ?? "").trim();
const segarkan = () => {
  revalidatePath("/bendahara");
  revalidatePath("/bendahara/transaksi");
};

// Dipakai dengan useFormState: (stateSebelumnya, formData) => { ok } | { error }
export async function topup(_prev, fd) {
  const user = await requireRole("BENDAHARA");
  const nis = teks(fd, "nis");
  const jumlah = Number(fd.get("jumlah"));
  const santri = await prisma.santri.findUnique({ where: { nis } });
  if (!santri) return { error: "Santri tidak ditemukan. Pilih dari daftar NIS." };
  if (!Number.isInteger(jumlah) || jumlah <= 0) return { error: "Jumlah top-up harus bilangan bulat lebih dari 0." };
  if (jumlah > 10000000) return { error: "Jumlah top-up terlalu besar (maks Rp10.000.000 per transaksi)." };

  const s = await prisma.$transaction(async (tx) => {
    const up = await tx.santri.update({ where: { id: santri.id }, data: { saldo: { increment: jumlah } } });
    await tx.transaksi.create({
      data: { santriId: santri.id, jenis: "TOPUP", jumlah, saldoSetelah: up.saldo, catatan: teks(fd, "catatan") || "Setoran dari wali", petugasId: user.id },
    });
    return up;
  });
  await notify(santri.waliId, "Uang saku diterima", `Uang saku ${santri.nama} bertambah ${rupiah(jumlah)}. Saldo sekarang ${rupiah(s.saldo)}.`);
  segarkan();
  return { ok: `Top-up ${rupiah(jumlah)} untuk ${santri.nama} berhasil. Saldo: ${rupiah(s.saldo)}.` };
}

export async function ambil(_prev, fd) {
  const user = await requireRole("BENDAHARA");

  if (!jendelaAmbilTerbuka()) return { error: "Pengambilan uang saku hanya dilayani pukul 16:00 - 17:00 WIB." };

  const nis = teks(fd, "nis");
  const jumlah = Number(fd.get("jumlah"));
  const santri = await prisma.santri.findUnique({ where: { nis } });
  if (!santri) return { error: "Santri tidak ditemukan. Pilih dari daftar NIS." };
  if (!Number.isInteger(jumlah) || jumlah <= 0) return { error: "Jumlah pengambilan harus bilangan bulat lebih dari 0." };

  const awalHari = awalHariWIB(bagianWIB().ymd);
  let hasil;
  try {
    hasil = await prisma.$transaction(async (tx) => {
      const terbaru = await tx.santri.findUnique({ where: { id: santri.id } });
      const agg = await tx.transaksi.aggregate({
        where: { santriId: santri.id, jenis: "AMBIL", createdAt: { gte: awalHari } },
        _sum: { jumlah: true },
      });
      const sudah = agg._sum.jumlah || 0;
      if (sudah + jumlah > BATAS_AMBIL_HARIAN) {
        throw new Error(`Batas pengambilan harian ${rupiah(BATAS_AMBIL_HARIAN)}. Hari ini sudah diambil ${rupiah(sudah)}, sisa jatah ${rupiah(BATAS_AMBIL_HARIAN - sudah)}.`);
      }
      if (jumlah > terbaru.saldo) throw new Error(`Saldo tidak cukup. Saldo ${santri.nama}: ${rupiah(terbaru.saldo)}.`);
      const up = await tx.santri.update({ where: { id: santri.id }, data: { saldo: { decrement: jumlah } } });
      await tx.transaksi.create({
        data: { santriId: santri.id, jenis: "AMBIL", jumlah, saldoSetelah: up.saldo, catatan: teks(fd, "catatan") || "Pengambilan uang saku", petugasId: user.id },
      });
      return up;
    });
  } catch (e) {
    return { error: e.message };
  }

  await notify(santri.waliId, "Pengambilan uang saku", `${santri.nama} mengambil ${rupiah(jumlah)}. Sisa saldo ${rupiah(hasil.saldo)}.`);
  if (hasil.saldo < BATAS_AMBIL_HARIAN) {
    await notify(santri.waliId, "Saldo uang saku menipis", `Saldo ${santri.nama} tinggal ${rupiah(hasil.saldo)} (di bawah ${rupiah(BATAS_AMBIL_HARIAN)}). Mohon kirim uang saku tambahan.`);
  }
  segarkan();
  return { ok: `Pengambilan ${rupiah(jumlah)} oleh ${santri.nama} dicatat. Sisa saldo: ${rupiah(hasil.saldo)}.` };
}
