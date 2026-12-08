"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession, HOME } from "@/lib/auth";

export async function login(formData) {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  const user = username ? await prisma.user.findUnique({ where: { username } }) : null;
  const cocok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !cocok) redirect("/login?err=1");
  if (!user.aktif) redirect("/login?err=nonaktif");
  await createSession(user);
  redirect(HOME[user.role]);
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
