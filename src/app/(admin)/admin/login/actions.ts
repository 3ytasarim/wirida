"use server";

import { createHash } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession, loginBlocked, loginFailed, loginSucceeded, verifyPassword } from "@/lib/auth";

export type LoginState = { error?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const parsed = z.object({ email: z.email().trim().toLowerCase(), password: z.string().min(1).max(200) }).safeParse({
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: form.get("password"),
  });
  if (!parsed.success) return { error: "Bitte gültige E-Mail und Passwort eingeben." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const key = createHash("sha256").update(ip).digest("hex");
  if (loginBlocked(key)) return { error: "Zu viele Versuche. Bitte in 15 Minuten erneut versuchen." };

  const user = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
  const ok = user && user.active && (await verifyPassword(user.passwordHash, parsed.data.password));
  if (!ok) {
    loginFailed(key);
    return { error: "E-Mail oder Passwort ist falsch." };
  }
  loginSucceeded(key);
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
