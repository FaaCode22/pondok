import Link from "next/link";
import NavLinks from "./NavLinks";
import { logout } from "@/app/actions/auth";
import { fmtTglPanjang } from "@/lib/time";

const NAMA_PERAN = { KEAMANAN: "Petugas Keamanan", BENDAHARA: "Bendahara", PENGASUH: "Pengasuh", WALI: "Wali Santri" };

export default function Shell({ session, links, children }) {
  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21h18" /><path d="M5 21V10l7-6 7 6v11" /><path d="M10 21v-6h4v6" />
            </svg>
          </span>
          <span><b>Pondok Mabar</b><small>Perizinan &amp; Uang Saku</small></span>
        </div>

        <NavLinks links={links} />

        <div className="side-user">
          <div className="nama">{session.nama}</div>
          <div className="peran">{NAMA_PERAN[session.role]}</div>
          <Link href="/akun" className="ganti-pw">Ubah password</Link>
          <form action={logout}><button type="submit">Keluar</button></form>
        </div>
      </aside>
      <div className="main">
        <main className="wrap">
          <header className="topbar">
            <div>
              <small>{fmtTglPanjang(new Date())}</small>
              <b>Assalamu&apos;alaikum, {session.nama}</b>
            </div>
            <span className="rolechip">{NAMA_PERAN[session.role]}</span>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
