import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function Layout({ children }) {
  const s = await requireRole("PENGASUH");
  const menunggu = await prisma.izin.count({ where: { status: "MENUNGGU_PENGASUH" } });
  const links = [
    { href: "/pengasuh", label: "Beranda", icon: "beranda" },
    { href: "/pengasuh/persetujuan", label: "Persetujuan", icon: "setuju", badge: menunggu },
    { href: "/pengasuh/keuangan", label: "Laporan Keuangan", icon: "laporan" },
  ];
  return <Shell session={s} links={links}>{children}</Shell>;
}
