// Mengisi database dengan data contoh:
// 312 santri (180 putra + 132 putri), wali (sebagian punya 2 anak), 3 petugas, tahun ajaran, 1 pekan ujian.
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const NAMA_L = ["Ahmad", "Muhammad", "Abdullah", "Yusuf", "Ibrahim", "Ismail", "Umar", "Ali", "Hasan", "Husain", "Zaid", "Bilal", "Faris", "Rafi", "Hamzah", "Idris", "Khalid", "Lutfi", "Nabil", "Salman"];
const NAMA_P = ["Aisyah", "Fatimah", "Khadijah", "Maryam", "Zainab", "Hafsah", "Salma", "Nadia", "Laila", "Amina", "Rahma", "Syifa", "Naila", "Hanifah", "Khansa", "Aulia", "Zahra", "Safiya", "Najwa", "Intan"];
const NAMA_KELUARGA = ["Hidayat", "Rahman", "Santoso", "Wijaya", "Pratama", "Nugroho", "Saputra", "Hakim", "Fauzi", "Maulana", "Ramadhan", "Syahputra", "Kurniawan", "Hasibuan", "Lubis", "Nasution", "Siregar", "Harahap", "Amin", "Ghazali", "Zubaidi", "Mubarok", "Firdaus", "Anwar", "Yahya"];
const KELAS = ["1A", "1B", "2A", "2B", "3A", "3B"];

async function main() {
  console.log("Menghapus data lama...");
  await prisma.notifikasi.deleteMany();
  await prisma.poinLog.deleteMany();
  await prisma.transaksi.deleteMany();
  await prisma.izin.deleteMany();
  await prisma.penjemput.deleteMany();
  await prisma.santri.deleteMany();
  await prisma.pekanUjian.deleteMany();
  await prisma.tahunAjaran.deleteMany();
  await prisma.user.deleteMany();

  const hashStaff = await bcrypt.hash("password123", 10);
  const hashWali = await bcrypt.hash("wali123", 10);

  await prisma.user.createMany({
    data: [
      { username: "keamanan1", passwordHash: hashStaff, nama: "Ustadz Keamanan", phone: "081200000001", role: "KEAMANAN" },
      { username: "bendahara1", passwordHash: hashStaff, nama: "Ustadzah Bendahara", phone: "081200000002", role: "BENDAHARA" },
      { username: "pengasuh1", passwordHash: hashStaff, nama: "KH. Pengasuh Pondok", phone: "081200000003", role: "PENGASUH" },
    ],
  });

  const ta = await prisma.tahunAjaran.create({ data: { nama: "2025/2026", aktif: true } });
  await prisma.tahunAjaran.create({ data: { nama: "2026/2027", aktif: false } });

  // --- Bangun daftar santri & wali (deterministik) ---
  const santriList = [];
  const waliList = []; // { username, nama, phone }
  for (let i = 0; i < 312; i++) {
    const gender = i < 180 ? "L" : "P";
    const pool = gender === "L" ? NAMA_L : NAMA_P;
    // setiap santri ke-2 pada kelipatan 6 menjadi adik dari santri sebelumnya (satu wali, dua anak)
    const adik = i % 6 === 1 && i > 0;
    let waliIdx;
    if (adik) {
      waliIdx = waliList.length - 1;
    } else {
      waliIdx = waliList.length;
      const kel = NAMA_KELUARGA[(i * 7) % NAMA_KELUARGA.length];
      const depanAyah = NAMA_L[(i * 3) % NAMA_L.length];
      const n = waliList.length + 1;
      waliList.push({
        username: "wali" + String(n).padStart(3, "0"),
        nama: `${depanAyah} ${kel}`,
        phone: "0812" + String(30000000 + n * 137).slice(0, 8),
        keluarga: kel,
      });
    }
    const w = waliList[waliIdx];
    santriList.push({
      nis: "2526" + String(i + 1).padStart(3, "0"),
      nama: `${pool[(i * 11 + 3) % pool.length]} ${pool[(i * 5) % pool.length] === pool[(i * 11 + 3) % pool.length] ? "Nur" : pool[(i * 5) % pool.length]} ${w.keluarga}`,
      gender,
      kelas: KELAS[i % KELAS.length],
      waliUsername: w.username,
      saldo: ((i * 37) % 40) * 2500, // 0 - 97.500, sebagian di bawah 20.000
    });
  }

  await prisma.user.createMany({
    data: waliList.map((w) => ({ username: w.username, passwordHash: hashWali, nama: `Bapak/Ibu ${w.nama}`, phone: w.phone, role: "WALI" })),
  });
  const waliRows = await prisma.user.findMany({ where: { role: "WALI" }, select: { id: true, username: true, nama: true } });
  const waliId = Object.fromEntries(waliRows.map((w) => [w.username, w.id]));

  await prisma.santri.createMany({
    data: santriList.map((s) => ({
      nis: s.nis, nama: s.nama, gender: s.gender, kelas: s.kelas,
      tahunAjaranId: ta.id, waliId: waliId[s.waliUsername], saldo: s.saldo,
    })),
  });

  // --- Daftar penjemput untuk santriwati (wali + sebagian punya anggota keluarga lain) ---
  const putri = await prisma.santri.findMany({ where: { gender: "P" }, include: { wali: true } });
  const penjemput = [];
  putri.forEach((s, idx) => {
    penjemput.push({ santriId: s.id, nama: s.wali.nama.replace("Bapak/Ibu ", ""), hubungan: idx % 2 ? "Ibu" : "Ayah", phone: s.wali.phone });
    if (idx % 3 === 0) penjemput.push({ santriId: s.id, nama: `${NAMA_L[(idx * 2) % NAMA_L.length]} ${NAMA_KELUARGA[idx % NAMA_KELUARGA.length]}`, hubungan: "Paman", phone: null });
  });
  await prisma.penjemput.createMany({ data: penjemput });

  // --- Pekan ujian contoh (2-3 minggu dari sekarang) ---
  const hari = 24 * 3600 * 1000;
  const dmy = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const mulai = new Date(`${dmy(Date.now() + 14 * hari)}T00:00:00+07:00`);
  const selesai = new Date(`${dmy(Date.now() + 21 * hari)}T23:59:59+07:00`);
  await prisma.pekanUjian.create({ data: { nama: "Ujian Akhir Semester Ganjil", tahunAjaranId: ta.id, mulai, selesai } });

  const total = await prisma.santri.count();
  const l = await prisma.santri.count({ where: { gender: "L" } });
  const p = await prisma.santri.count({ where: { gender: "P" } });
  console.log(`Selesai. Santri: ${total} (putra ${l}, putri ${p}), wali: ${waliList.length}`);
  console.log("Login contoh: keamanan1 / bendahara1 / pengasuh1  (password: password123)");
  console.log("              wali001 ... wali" + String(waliList.length).padStart(3, "0") + "  (password: wali123)");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
