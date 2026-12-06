import "server-only";
import { cache } from "react";
import { prisma, hasDatabase } from "@/lib/db";
import { BRAND } from "@/content/site";

/** Im Admin-Panel pflegbare Einstellungen. Leere Felder fallen auf die Vorgabe zurück. */
export const SETTING_FIELDS = {
  // Kontakt
  email: { label: "E-Mail (öffentlich)", group: "kontakt", def: BRAND.email },
  phone: { label: "Telefon (zentral)", group: "kontakt", def: "", hint: "z. B. +49 7141 123456" },
  whatsapp: { label: "WhatsApp-Nummer", group: "kontakt", def: "", hint: "Internationales Format ohne +, z. B. 4917612345678. Leer = Button ausgeblendet." },
  whatsappText: { label: "WhatsApp-Starttext", group: "kontakt", def: "Hallo WIRIDA, ich möchte einen Schaden melden." },
  // Startseite
  heroEyebrow: { label: "Hero – Überzeile", group: "start", def: "Fahrzeug- & Schadenzentrum" },
  heroTitle: { label: "Hero – Slogan", group: "start", def: BRAND.slogan },
  heroText: { label: "Hero – Text", group: "start", wide: true, def: "Unfall, Lack, Smart Repair, CNC-Felgen und Schadenmanagement – alles aus einer Hand. Mit über 30 Jahren Erfahrung im Automobilbereich." },
  heroVideo: { label: "Startseite oben – Hintergrundvideo", group: "start", def: "", video: true, hint: "Läuft stumm in Endlosschleife hinter der Überschrift (wird schwarz-weiß dargestellt). MP4, max. 35 MB, ideal 10–20 s, 1080p. Wird erst nach dem Seitenaufbau geladen." },
  heroPoster: { label: "Startseite oben – Standbild", group: "start", def: "", image: true, hint: "Erscheint sofort beim Öffnen und so lange, bis das Video geladen ist – am besten ein Einzelbild aus dem Video. Ohne Video bleibt dieses Bild stehen." },
  aboutImage: { label: "Über uns – Bild", group: "start", def: "", image: true, hint: "Werkstattbild im Abschnitt „Über uns“ der Startseite und oben auf der Seite „Über WIRIDA“." },
  years: { label: "Jahre Erfahrung", group: "start", def: "30" },
  // Social & Tracking
  instagram: { label: "Instagram-URL", group: "social", def: "" },
  facebook: { label: "Facebook-URL", group: "social", def: "" },
  linkedin: { label: "LinkedIn-URL", group: "social", def: "" },
  youtube: { label: "YouTube-URL", group: "social", def: "" },
  googleReviews: { label: "Google-Bewertungen-URL", group: "social", def: "" },
  gtmId: { label: "Google Tag Manager ID", group: "tracking", def: "", hint: "GTM-XXXXXXX — lädt erst nach Cookie-Zustimmung." },
  clarityId: { label: "Microsoft Clarity ID", group: "tracking", def: "", hint: "Lädt erst nach Cookie-Zustimmung." },
  gscVerification: { label: "Google Search Console – Verifizierungscode", group: "tracking", def: "" },
  bingVerification: { label: "Bing Webmaster – Verifizierungscode", group: "tracking", def: "" },
  ogDefault: { label: "Standard-Teilen-Bild (OG)", group: "tracking", def: "", image: true },
  // Rechtliches (Markdown)
  impressum: { label: "Impressum (Markdown)", group: "recht", def: "", long: true },
  datenschutz: { label: "Datenschutzerklärung (Markdown)", group: "recht", def: "", long: true },
} as const satisfies Record<string, { label: string; group: string; def: string; hint?: string; image?: boolean; video?: boolean; long?: boolean; wide?: boolean }>;

export type SettingKey = keyof typeof SETTING_FIELDS;
export type SiteSettings = Record<SettingKey, string>;

export const SETTING_KEYS = Object.keys(SETTING_FIELDS) as SettingKey[];

export const DEFAULT_SETTINGS = Object.fromEntries(SETTING_KEYS.map((k) => [k, SETTING_FIELDS[k].def])) as SiteSettings;

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!hasDatabase) return DEFAULT_SETTINGS;
  try {
    const rows = await prisma.siteSetting.findMany();
    const merged = { ...DEFAULT_SETTINGS };
    for (const r of rows) {
      if ((SETTING_KEYS as string[]).includes(r.key) && r.value.trim()) merged[r.key as SettingKey] = r.value.trim();
    }
    return merged;
  } catch (err) {
    console.error("[settings] nicht lesbar – Vorgaben aktiv", err);
    return DEFAULT_SETTINGS;
  }
});

export function whatsappLink(s: SiteSettings) {
  const n = s.whatsapp.replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(s.whatsappText)}`;
}

export const telLink = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
