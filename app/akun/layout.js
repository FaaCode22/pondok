import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import { getSession, HOME } from "@/lib/auth";

export default async function Layout({ children }) {
  const s = await getSession();
  if (!s) redirect("/login");
  return <Shell session={s} links={[{ href: HOME[s.role], label: "Kembali ke beranda", icon: "beranda" }]}>{children}</Shell>;
}
