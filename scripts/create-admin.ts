/**
 * Legt einen Admin an bzw. setzt das Passwort zurück.
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NAME="..." npm run admin:create
 * Ohne ADMIN_PASSWORD wird ein starkes Zufallspasswort erzeugt und nur in .admin-credentials.local gespeichert
 * (gitignored, keine Konsolenausgabe).
 */
import "dotenv/config";
import { randomBytes } from "crypto";
import { writeFileSync } from "fs";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }) });

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!email) throw new Error("ADMIN_EMAIL fehlt");
  const name = process.env.ADMIN_NAME || "Administrator";
  const generated = !process.env.ADMIN_PASSWORD;
  const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString("base64url");
  if (password.length < 10) throw new Error("Passwort braucht mindestens 10 Zeichen");
  const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
  await prisma.adminUser.upsert({ where: { email }, create: { email, name, passwordHash, role: "ADMIN" }, update: { passwordHash, active: true } });
  if (generated) {
    writeFileSync(".admin-credentials.local", `email=${email}\npassword=${password}\n`, { mode: 0o600 });
    console.log(`Admin bereit: ${email} — Passwort in .admin-credentials.local.`);
  } else {
    console.log(`Admin bereit: ${email}`);
  }
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
