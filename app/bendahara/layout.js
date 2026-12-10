import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";

export default async function Layout({ children }) {
  const s = await requireRole("BENDAHARA");
  const links = [
    { href: "/bendahara", label: "Uang saku", icon: "uang" },
    { href: "/bendahara/transaksi", label: "Transaksi", icon: "transaksi" },
  ];
  return <Shell session={s} links={links}>{children}</Shell>;
}
