import { logout } from "@/app/actions/auth";
import GlassyShell from "@/components/GlassyShell";
import RolePageTransition from "@/components/RolePageTransition";

const NAMA_PERAN = { KEAMANAN: "Petugas Keamanan", BENDAHARA: "Bendahara", PENGASUH: "Pengasuh", WALI: "Wali Santri" };

export default function Shell({ session, links, mobileLinks, mobileBellHref, mobileBellBadge = 0, children }) {
  return (
    <GlassyShell
      roleLabel={NAMA_PERAN[session.role]}
      links={links}
      mobileLinks={mobileLinks}
      mobileBellHref={mobileBellHref}
      mobileBellBadge={mobileBellBadge}
      logoutAction={logout}
    >
      <RolePageTransition>{children}</RolePageTransition>
    </GlassyShell>
  );
}
