import "server-only";
import path from "path";
import nodemailer from "nodemailer";
import { PRIVATE_ROOT, isFahrzeugschein } from "@/lib/uploads";
import { siteUrl } from "@/lib/seo";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type MailData = {
  id: string;
  kind: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
  vehicle?: string;
  service?: string;
  location?: string;
  message: string;
  images: string[];
};

/** Sendet die Anfrage inkl. Schadenfotos an info@wirida.de. Ohne SMTP-Konfiguration: false (Anfrage bleibt im Admin). */
export async function sendInquiryMail(d: MailData): Promise<boolean> {
  if (!process.env.SMTP_HOST) return false;
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  const subjectKind = d.kind === "business" ? "Business-Anfrage" : "Schadenmeldung";
  const rows = [
    ["Art", subjectKind],
    ["Name", d.name],
    ["Firma", d.company],
    ["Telefon", d.phone],
    ["E-Mail", d.email],
    ["Fahrzeug", d.vehicle],
    ["Leistung", d.service],
    ["Standort", d.location],
    ["Fahrzeugschein", d.images.some(isFahrzeugschein) ? "im Anhang" : "nicht hochgeladen"],
    ["Bilder", d.images.filter((x) => !isFahrzeugschein(x)).length ? `${d.images.filter((x) => !isFahrzeugschein(x)).length} im Anhang` : "keine"],
  ].filter(([, v]) => v) as [string, string][];
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;color:#111">
<div style="background:#060607;color:#fff;padding:22px 26px;font-weight:700;letter-spacing:.18em">WIRIDA · ${subjectKind.toUpperCase()}</div>
<table style="border-collapse:collapse;width:100%;margin-top:16px">${rows
    .map(([k, v]) => `<tr><td style="padding:8px 10px;border-bottom:1px solid #eee;color:#666;width:140px">${k}</td><td style="padding:8px 10px;border-bottom:1px solid #eee;font-weight:600">${esc(v)}</td></tr>`)
    .join("")}</table>
<p style="white-space:pre-wrap;background:#f4f5f7;padding:16px;margin-top:16px">${esc(d.message)}</p>
<p style="margin-top:20px"><a href="${siteUrl()}/admin/anfragen/${d.id}" style="background:#060607;color:#fff;padding:12px 18px;text-decoration:none;display:inline-block">Im Admin-Panel öffnen</a></p></div>`;
  await t.sendMail({
    from: process.env.MAIL_FROM || "WIRIDA Website <info@wirida.de>",
    to: process.env.MAIL_TO || "info@wirida.de",
    replyTo: d.email,
    subject: `${subjectKind}: ${d.name}${d.vehicle ? ` – ${d.vehicle}` : ""}`,
    html,
    attachments: [
      ...d.images.filter(isFahrzeugschein).map((rel) => ({ filename: "fahrzeugschein.jpg", path: path.join(PRIVATE_ROOT, rel) })),
      ...d.images.filter((x) => !isFahrzeugschein(x)).map((rel, i) => ({ filename: `schaden-${i + 1}.jpg`, path: path.join(PRIVATE_ROOT, rel) })),
    ],
  });
  return true;
}
