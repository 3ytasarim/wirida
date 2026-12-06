import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import sharp from "sharp";
import { slugify } from "@/lib/cn";

const ROOT = process.env.UPLOAD_DIR ? path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR) : path.join(process.cwd(), "storage");
/** Öffentliche Medien (Admin-Uploads) — ausgeliefert über /uploads/... */
export const PUBLIC_ROOT = path.join(ROOT, "public");
/** Private Kundendateien (Schadenfotos) — nur im Admin sichtbar. */
export const PRIVATE_ROOT = path.join(ROOT, "private");

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const RESPONSIVE_WIDTHS = [640, 1280, 1920] as const;

function checkSignature(buf: Buffer) {
  const sig = buf.subarray(0, 12);
  return (
    (sig[0] === 0xff && sig[1] === 0xd8) || // jpg
    (sig[0] === 0x89 && sig[1] === 0x50) || // png
    sig.subarray(8, 12).toString() === "WEBP" ||
    sig.subarray(4, 12).toString().startsWith("ftyp") // avif/heic
  );
}

async function readImage(file: File, maxMb: number) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Nur JPG, PNG, WEBP oder AVIF erlaubt.");
  if (file.size > maxMb * 1024 * 1024) throw new Error(`Datei größer als ${maxMb} MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  if (!checkSignature(buf)) throw new Error("Dateiinhalt ist kein gültiges Bild.");
  return buf;
}

/**
 * Speichert ein Admin-Bild als WebP in mehreren Breiten.
 * Rückgabe: /uploads/JJJJ/MM/name.w1920.webp — die Endung ".wNNNN" nennt die größte Variante,
 * daraus baut <Img> automatisch das srcset (name.w640.webp, name.w1280.webp …).
 */
export async function saveImage(file: File, nameHint?: string): Promise<string> {
  const buf = await readImage(file, 15);
  const img = sharp(buf, { failOn: "error" }).rotate();
  const meta = await img.metadata();
  const width = meta.width ?? 1920;
  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(PUBLIC_ROOT, sub);
  await mkdir(dir, { recursive: true });
  const base = `${slugify(nameHint || file.name.replace(/\.[^.]+$/, ""), 60)}-${randomBytes(3).toString("hex")}`;
  const largest = Math.min(width, 1920);
  const widths: number[] = RESPONSIVE_WIDTHS.filter((w) => w < largest);
  widths.push(largest);
  for (const w of widths) {
    const out = await sharp(buf).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    await writeFile(path.join(dir, `${base}.w${w}.webp`), out);
  }
  return `/uploads/${sub}/${base}.w${widths[widths.length - 1]}.webp`;
}

/** Speichert ein Kunden-Schadenfoto privat (verkleinert, Metadaten/GPS entfernt). Rückgabe: relativer Dateiname. */
export async function savePrivateImage(file: File, folder: string): Promise<string> {
  const buf = await readImage(file, 12);
  const out = await sharp(buf).rotate().resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const dir = path.join(PRIVATE_ROOT, "anfragen", folder);
  await mkdir(dir, { recursive: true });
  const name = `${randomBytes(6).toString("hex")}.jpg`;
  await writeFile(path.join(dir, name), out);
  return `anfragen/${folder}/${name}`;
}
