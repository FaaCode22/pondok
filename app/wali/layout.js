import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function Layout({ children }) {
  const s = await requireRole("WALI");
  const [belum, anakPertama] = await Promise.all([
    prisma.notifikasi.count({ where: { userId: s.id, dibaca: false } }),
    prisma.santri.findFirst({ where: { waliId: s.id }, orderBy: { nama: "asc" }, select: { id: true } }),
  ]);
  const links = [
    { href: "/wali", label: "Anak Saya", icon: "santri" },
    { href: "/wali/notifikasi", label: "Notifikasi", icon: "notif", badge: belum },
  ];
  const mobileLinks = [
    { href: "/wali", label: "Anak", icon: "santri" },
    { href: anakPertama ? `/wali/anak/${anakPertama.id}#izin` : "/wali", label: "Izin", icon: "ujian" },
    { href: anakPertama ? `/wali/anak/${anakPertama.id}#saldo` : "/wali", label: "Saldo", icon: "uang" },
    { href: "/akun", label: "Akun", icon: "akun" },
  ];
  return (
    <Shell session={s} links={links} mobileLinks={mobileLinks} mobileBellHref="/wali/notifikasi" mobileBellBadge={belum}>
      {children}
    </Shell>
  );
}
