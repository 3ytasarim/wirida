"use server";

import { headers } from "next/headers";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { FAHRZEUGSCHEIN_PREFIX, savePrivateImage } from "@/lib/uploads";
import { sendInquiryMail } from "@/lib/mail";

export type InquiryState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; /** Vorgangsnummer (ID der Anfrage im Admin-Panel) */ ref?: string };

const REQUEST_LABELS: Record<string, string> = {
  schaden: "Schaden melden",
  angebot: "Angebot anfragen",
  termin: "Termin anfragen",
  transport: "Transport anfragen",
  business: "Geschäftskundenanfrage",
  rueckruf: "Rückruf anfragen",
};

const MAX_FILES = 8;

const schema = z.object({
  kind: z.enum(["schaden", "business"]).default("schaden"),
  anliegen: z.string().trim().max(40).optional(),
  name: z.string().trim().min(2, "Bitte Namen angeben.").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Bitte Telefonnummer angeben.")
    .max(40)
    .regex(/^[+\d][\d\s/().-]{5,}$/, "Telefonnummer prüfen."),
  email: z.email("Bitte gültige E-Mail-Adresse angeben.").max(160),
  company: z.string().trim().max(160).optional(),
  vehicle: z.string().trim().max(160).optional(),
  hsn: z.union([z.literal(""), z.string().trim().regex(/^\d{4}$/, "HSN: bitte 4 Ziffern angeben (Feld 2.1).")]).optional(),
  tsn: z.union([z.literal(""), z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3}$/, "TSN: bitte die ersten 3 Zeichen angeben (Feld 2.2).")]).optional(),
  service: z.string().trim().max(160).optional(),
  location: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10, "Bitte beschreiben Sie Ihr Anliegen kurz (mind. 10 Zeichen).").max(4000),
  consent: z.literal("on", { error: "Bitte stimmen Sie der Datenverarbeitung zu." }),
});

/* Einfache Drossel: max. 5 Anfragen pro IP und Stunde (Prozess-Speicher). */
const hits = new Map<string, number[]>();
function limited(key: string) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < 3_600_000);
  if (arr.length >= 5) return true;
  hits.set(key, [...arr, now]);
  return false;
}

export async function submitInquiry(form: FormData): Promise<InquiryState> {
  // Honeypot: von Menschen unsichtbar, Bots füllen es aus.
  if (String(form.get("website") ?? "").trim()) return { ok: true };
  // Zu schnelles Absenden (< 3 s nach Laden) → Bot.
  const started = Number(form.get("t") ?? 0);
  if (started && Date.now() - started < 3000) return { ok: true };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(ip + (process.env.DATABASE_URL ?? "")).digest("hex").slice(0, 32);
  if (limited(ipHash)) return { error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut oder schreiben Sie uns per WhatsApp." };

  const raw = Object.fromEntries(["kind", "anliegen", "name", "phone", "email", "company", "vehicle", "hsn", "tsn", "service", "location", "message", "consent"].map((k) => [k, form.get(k) ?? undefined]));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Bitte prüfen Sie die markierten Felder.", fieldErrors };
  }
  const d = parsed.data;
  // Anliegen (Formularanfang) steht in der gespeicherten Nachricht vorne – kein eigenes DB-Feld nötig.
  const anliegen = REQUEST_LABELS[d.anliegen ?? ""];
  const message = anliegen ? `Anliegen: ${anliegen}\n\n${d.message}` : d.message;

  // Schlüsselnummern an die Fahrzeugangabe anhängen (kein eigenes DB-Feld nötig)
  const keys = [d.hsn && `HSN ${d.hsn}`, d.tsn && `TSN ${d.tsn}`].filter(Boolean).join(" / ");
  const vehicle = [d.vehicle, keys].filter(Boolean).join(" · ").slice(0, 200) || undefined;

  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_FILES) return { error: `Maximal ${MAX_FILES} Bilder pro Anfrage.` };

  const docFile = form.get("fahrzeugschein");
  const doc = docFile instanceof File && docFile.size > 0 ? docFile : null;

  const folder = `${new Date().toISOString().slice(0, 10)}-${randomBytes(4).toString("hex")}`;
  const images: string[] = [];
  for (const f of files) {
    try {
      images.push(await savePrivateImage(f, folder));
    } catch (e) {
      console.error("[inquiry] Bild abgelehnt", f.name, (e as Error).message);
      return { error: "Diese Datei konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut." };
    }
  }

  // Fahrzeugschein als eigenes, gekennzeichnetes Bild (Dateiname beginnt mit FAHRZEUGSCHEIN_PREFIX)
  if (doc) {
    try {
      images.unshift(await savePrivateImage(doc, folder, FAHRZEUGSCHEIN_PREFIX));
    } catch (e) {
      console.error("[inquiry] Fahrzeugschein abgelehnt", doc.name, (e as Error).message);
      return { error: "Der Fahrzeugschein konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut." };
    }
  }

  const inquiry = await prisma.inquiry.create({
    data: {
      kind: d.kind,
      name: d.name,
      phone: d.phone,
      email: d.email,
      company: d.company || null,
      vehicle: vehicle ?? null,
      service: d.service || null,
      location: d.location || null,
      message,
      images,
      ipHash,
      sourceUrl: h.get("referer")?.slice(0, 300) ?? null,
    },
  });

  try {
    const sent = await sendInquiryMail({ ...d, vehicle, message, id: inquiry.id, images });
    if (sent) await prisma.inquiry.update({ where: { id: inquiry.id }, data: { mailSent: true } });
  } catch (err) {
    // Anfrage ist gespeichert und im Admin sichtbar – Mailfehler nur protokollieren.
    console.error("[inquiry] Mailversand fehlgeschlagen", err);
  }

  return { ok: true, ref: inquiry.id };
}
