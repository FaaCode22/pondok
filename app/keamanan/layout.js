import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function Layout({ children }) {
  const s = await requireRole("KEAMANAN");
  const [diajukan, belumWa] = await Promise.all([
    prisma.izin.count({ where: { status: "DIAJUKAN" } }),
    prisma.izin.count({ where: { status: "DITOLAK", ditolakOleh: "PENGASUH", waDikirim: false } }),
  ]);
  const links = [
    { href: "/keamanan", label: "Beranda", icon: "beranda" },
    { href: "/keamanan/santri", label: "Data Santri", icon: "santri" },
    { href: "/keamanan/izin", label: "Izin", icon: "izin", badge: diajukan + belumWa },
    { href: "/keamanan/ujian", label: "Pekan Ujian", icon: "ujian" },
    { href: "/keamanan/pengguna", label: "Pengguna", icon: "pengguna" },
  ];
  return <Shell session={s} links={links}>{children}</Shell>;
}
