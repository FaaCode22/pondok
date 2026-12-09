import { redirect } from "next/navigation";
import { getSession, HOME } from "@/lib/auth";
import { login } from "@/app/actions/auth";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage({ searchParams }) {
  const s = await getSession();
  if (s) redirect(HOME[s.role]);

  const error = searchParams?.err === "nonaktif"
    ? "Akun ini dinonaktifkan. Hubungi petugas keamanan."
    : searchParams?.err
      ? "Username atau password salah."
      : "";

  return (
    <main className="lg-halaman">
      <svg className="lg-latar" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="lg-hijau" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#0b7d5e" stopOpacity=".75" /><stop offset="1" stopColor="#6fcfae" stopOpacity=".55" /></linearGradient>
          <linearGradient id="lg-emas" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e9a826" stopOpacity=".85" /><stop offset="1" stopColor="#f6d98f" stopOpacity=".6" /></linearGradient>
          <radialGradient id="lg-biru"><stop stopColor="#2fb08f" stopOpacity=".7" /><stop offset="1" stopColor="#bfe8d6" stopOpacity=".35" /></radialGradient>
          <filter id="lg-b35"><feGaussianBlur stdDeviation="35" /></filter><filter id="lg-b25"><feGaussianBlur stdDeviation="25" /></filter><filter id="lg-b45"><feGaussianBlur stdDeviation="45" /></filter>
        </defs>
        <g className="lg-f1"><ellipse cx="200" cy="500" rx="250" ry="180" transform="rotate(-30 200 500)" fill="url(#lg-hijau)" filter="url(#lg-b35)" /><rect x="500" y="100" width="300" height="250" rx="80" transform="rotate(15 650 225)" fill="url(#lg-emas)" filter="url(#lg-b25)" /></g>
        <g className="lg-f2"><circle cx="650" cy="450" r="150" fill="url(#lg-biru)" filter="url(#lg-b45)" opacity=".7" /><ellipse cx="50" cy="150" rx="180" ry="120" fill="#cfeee1" filter="url(#lg-b25)" opacity=".9" /></g>
      </svg>
      <div className="lg-pola" aria-hidden="true" />
      <div className="lg-merek"><span className="lg-logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18" /><path d="M5 21V10l7-6 7 6v11" /><path d="M10 21v-6h4v6" /></svg></span><strong>Pondok Mabar</strong></div>
      <LoginForm action={login} error={error} />
    </main>
  );
}
