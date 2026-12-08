import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";

export const HOME = {
  KEAMANAN: "/keamanan",
  BENDAHARA: "/bendahara",
  PENGASUH: "/pengasuh",
  WALI: "/wali",
};

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-ganti-di-produksi-0123456789");

export async function createSession(user) {
  const token = await new SignJWT({ id: user.id, role: user.role, nama: user.nama })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("8h")
    .sign(key());
  cookies().set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function destroySession() {
  cookies().delete("session");
}

// Sesi hanya sah jika akunnya masih ada dan aktif. Peran dan nama diambil dari database,
// sehingga akun yang dinonaktifkan langsung tidak bisa masuk lagi walau cookie belum kedaluwarsa.
export async function getSession() {
  const t = cookies().get("session")?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key());
    const u = await prisma.user.findUnique({ where: { id: Number(payload.id) }, select: { id: true, role: true, nama: true, aktif: true } });
    if (!u || !u.aktif) return null;
    return { id: u.id, role: u.role, nama: u.nama };
  } catch {
    return null;
  }
}

// Dipakai di layout dan di setiap server action: tolak jika bukan peran yang tepat.
export async function requireRole(role) {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.role !== role) redirect(HOME[s.role] || "/login");
  return s;
}
