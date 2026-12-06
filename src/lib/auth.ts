import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "crypto";
import { hash, verify } from "@node-rs/argon2";
import { prisma } from "@/lib/db";

export const SESSION_COOKIE = "wirida_admin";
const TTL = 1000 * 60 * 60 * 24 * 7;
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

export const hashPassword = (p: string) => hash(p, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
export const verifyPassword = (h: string, p: string) => verify(h, p);

export type AdminSession = { id: string; name: string; email: string; role: "ADMIN" | "EDITOR" };

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + TTL);
  await prisma.session.create({ data: { adminUserId: userId, tokenHash: sha(token), expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const s = await prisma.session.findUnique({ where: { tokenHash: sha(token) }, include: { adminUser: true } });
  if (!s || s.expiresAt < new Date() || !s.adminUser.active) return null;
  return { id: s.adminUser.id, name: s.adminUser.name, email: s.adminUser.email, role: s.adminUser.role };
}

export async function requireAdmin(): Promise<AdminSession> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  return s;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: sha(token) } });
  store.delete(SESSION_COOKIE);
}

/* Login-Sperre: 8 Fehlversuche pro IP in 15 Minuten. */
const fails = new Map<string, number[]>();
export function loginBlocked(key: string) {
  const now = Date.now();
  const arr = (fails.get(key) ?? []).filter((t) => now - t < 15 * 60_000);
  fails.set(key, arr);
  return arr.length >= 8;
}
export function loginFailed(key: string) {
  fails.set(key, [...(fails.get(key) ?? []), Date.now()]);
}
export function loginSucceeded(key: string) {
  fails.delete(key);
}
