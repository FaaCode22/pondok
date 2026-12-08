import { redirect } from "next/navigation";
import { getSession, HOME } from "@/lib/auth";
import { login } from "@/app/actions/auth";
import PasswordInput from "@/components/PasswordInput";

export default async function LoginPage({ searchParams }) {
  const s = await getSession();
  if (s) redirect(HOME[s.role]);
  return (
    <div className="login-c">
      <div className="orb o1" />
      <div className="orb o2" />
      <div className="orb o3" />

      <div className="glass">
        <span className="logo" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21h18" /><path d="M5 21V10l7-6 7 6v11" /><path d="M10 21v-6h4v6" />
          </svg>
        </span>
        <h1>Selamat datang</h1>
        <p className="sub">Masuk ke Sistem Pondok Mabar</p>

        {searchParams?.err === "nonaktif" && <div className="flash err">Akun ini dinonaktifkan. Hubungi petugas keamanan.</div>}
        {searchParams?.err && searchParams.err !== "nonaktif" && <div className="flash err">Username atau password salah.</div>}

        <form action={login} className="f">
          <label>Username
            <input name="username" autoComplete="username" placeholder="Username" required autoFocus />
          </label>
          <label>Password
            <PasswordInput name="password" autoComplete="current-password" placeholder="Password" required />
          </label>
          <button className="btn" type="submit">Masuk</button>
        </form>

        <p className="tip">Perizinan &amp; uang saku santri</p>
      </div>
    </div>
  );
}
