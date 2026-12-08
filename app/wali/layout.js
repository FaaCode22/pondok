import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function Layout({ children }) {
  const s = await requireRole("WALI");
  const belum = await prisma.notifikasi.count({ where: { userId: s.id, dibaca: false } });
  const links = [
    { href: "/wali", label: "Anak Saya", icon: "santri" },
    { href: "/wali/notifikasi", label: "Notifikasi", icon: "notif", badge: belum },
  ];
  return <Shell session={s} links={links}>{children}</Shell>;
}
