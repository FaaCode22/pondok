import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";

export default async function Layout({ children }) {
  const s = await requireRole("BENDAHARA");
  const links = [
    { href: "/bendahara", label: "Uang Saku", icon: "uang" },
    { href: "/bendahara/transaksi", label: "Transaksi", icon: "laporan" },
  ];
  return <Shell session={s} links={links}>{children}</Shell>;
}
