"use client";
import { usePathname } from "next/navigation";

const TITLES = [
  ["/pengasuh/persetujuan", "Persetujuan Izin"],
  ["/pengasuh/keuangan", "Laporan Keuangan"],
  ["/pengasuh", "Beranda Pengasuh"],
  ["/bendahara/transaksi", "Transaksi"],
  ["/bendahara", "Uang Saku Santri"],
  ["/keamanan/santri", "Data Santri"],
  ["/keamanan/izin", "Izin Santri"],
  ["/keamanan/ujian", "Pekan Ujian"],
  ["/keamanan/pengguna", "Pengguna"],
  ["/keamanan", "Beranda Keamanan"],
  ["/wali/notifikasi", "Notifikasi"],
  ["/wali/anak", "Detail Santri"],
  ["/wali", "Anak Saya"],
  ["/akun", "Akun Saya"],
];

export default function MobileTitle({ fallback = "Pondok Pesantren Uniq Mama Ghufron" }) {
  const path = usePathname() || "";
  const match = TITLES.find(([prefix]) => path === prefix || path.startsWith(prefix + "/"));
  return <h2 className="mobile-hero-title">{match ? match[1] : fallback}</h2>;
}
