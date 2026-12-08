import { prisma } from "./db";

export async function notify(userId, judul, isi) {
  await prisma.notifikasi.create({ data: { userId, judul, isi } });
}
