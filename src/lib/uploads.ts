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

const VIDEO_TYPES: Record<string, string> = { "video/mp4": ".mp4", "video/webm": ".webm" };
export const VIDEO_MAX_MB = 35;

/** Speichert ein Admin-Video (MP4/WebM) unverändert. Rückgabe: /uploads/JJJJ/MM/name.mp4 */
export async function saveVideo(file: File, nameHint?: string): Promise<string> {
  const ext = VIDEO_TYPES[file.type];
  if (!ext) throw new Error("Nur MP4 oder WebM erlaubt.");
  if (file.size > VIDEO_MAX_MB * 1024 * 1024) throw new Error(`Video größer als ${VIDEO_MAX_MB} MB – bitte komprimieren (z. B. HandBrake, 1080p).`);
  const buf = Buffer.from(await file.arrayBuffer());
  const isMp4 = buf.subarray(4, 8).toString() === "ftyp";
  const isWebm = buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  if (!(ext === ".mp4" ? isMp4 : isWebm)) throw new Error("Dateiinhalt ist kein gültiges Video.");
  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dir = path.join(PUBLIC_ROOT, sub);
  await mkdir(dir, { recursive: true });
  const base = `${slugify(nameHint || file.name.replace(/\.[^.]+$/, ""), 60)}-${randomBytes(3).toString("hex")}`;
  await writeFile(path.join(dir, base + ext), buf);
  return `/uploads/${sub}/${base}${ext}`;
}

/** Speichert ein Kunden-Schadenfoto privat (verkleinert, Metadaten/GPS entfernt). Rückgabe: relativer Dateiname. */
/** Kennzeichnung des Fahrzeugschein-Fotos im Dateinamen privater Anfragebilder. */
export const FAHRZEUGSCHEIN_PREFIX = "fahrzeugschein-";
export const isFahrzeugschein = (rel: string) => rel.split("/").pop()?.startsWith(FAHRZEUGSCHEIN_PREFIX) ?? false;

export async function savePrivateImage(file: File, folder: string, prefix = ""): Promise<string> {
  const buf = await readImage(file, 12);
  const out = await sharp(buf).rotate().resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const dir = path.join(PRIVATE_ROOT, "anfragen", folder);
  await mkdir(dir, { recursive: true });
  const name = `${prefix}${randomBytes(6).toString("hex")}.jpg`;
  await writeFile(path.join(dir, name), out);
  return `anfragen/${folder}/${name}`;
}
