"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { rm } from "fs/promises";
import path from "path";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, requireAdmin, verifyPassword } from "@/lib/auth";
import { PRIVATE_ROOT, saveImage, saveVideo } from "@/lib/uploads";
import { renderMarkdown, readingMinutes } from "@/lib/markdown";
import { SETTING_KEYS } from "@/lib/settings";
import { slugify } from "@/lib/cn";
import type { State } from "@/components/admin/client";

/* ── Helfer ─────────────────────────────────────────────────── */
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const int = (f: FormData, k: string, d = 0) => {
  const n = Number.parseInt(str(f, k), 10);
  return Number.isFinite(n) ? n : d;
};
const json = <T,>(f: FormData, k: string, d: T): T => {
  try {
    return JSON.parse(str(f, k) || "null") ?? d;
  } catch {
    return d;
  }
};
function seo(f: FormData) {
  return { seoTitle: str(f, "seoTitle"), seoDescription: str(f, "seoDescription"), seoKeywords: str(f, "seoKeywords"), canonical: str(f, "canonical"), noindex: bool(f, "noindex") };
}
/** Website-Cache nach jeder Änderung erneuern (ISR). */
const refresh = () => revalidatePath("/", "layout");
const isUnique = (e: unknown) => (e as { code?: string })?.code === "P2002";

/* ── Medien ─────────────────────────────────────────────────── */
export async function uploadImage(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Keine Datei gewählt." };
  try {
    return { url: await saveImage(file, str(form, "name") || undefined) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function uploadVideo(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Keine Datei gewählt." };
  try {
    return { url: await saveVideo(file, str(form, "name") || undefined) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function previewMarkdown(md: string): Promise<string> {
  await requireAdmin();
  return renderMarkdown(md);
}

/* ── Anfragen ───────────────────────────────────────────────── */
export async function updateInquiry(id: string, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const status = z.enum(["NEW", "IN_PROGRESS", "DONE", "SPAM"]).safeParse(str(form, "status"));
  if (!status.success) return { error: "Ungültiger Status." };
  await prisma.inquiry.update({ where: { id }, data: { status: status.data, note: str(form, "note") || null } });
  revalidatePath("/admin", "layout");
  return { message: "Gespeichert." };
}

export async function deleteInquiry(id: string) {
  await requireAdmin();
  const inq = await prisma.inquiry.findUnique({ where: { id } });
  if (inq) {
    const dirs = new Set((inq.images as string[]).map((p) => path.dirname(p)));
    for (const d of dirs) {
      const abs = path.resolve(PRIVATE_ROOT, d);
      if (abs.startsWith(PRIVATE_ROOT + path.sep)) await rm(abs, { recursive: true, force: true });
    }
    await prisma.inquiry.delete({ where: { id } });
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/anfragen");
}

/* ── Seiten-SEO ─────────────────────────────────────────────── */
export async function savePageSeo(pathKey: string, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const s = seo(form);
  await prisma.pageSeo.update({
    where: { path: pathKey },
    data: { title: s.seoTitle, description: s.seoDescription, keywords: s.seoKeywords, canonical: s.canonical, noindex: s.noindex, ogImage: str(form, "ogImage") },
  });
  refresh();
  return { message: "SEO-Daten gespeichert." };
}

/* ── Leistungen ─────────────────────────────────────────────── */
export async function saveService(id: string | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const title = str(form, "title");
  const slug = slugify(str(form, "slug") || title);
  if (title.length < 3) return { error: "Titel fehlt." };
  const data = {
    title,
    slug,
    shortTitle: str(form, "shortTitle") || title,
    tagline: str(form, "tagline"),
    intro: str(form, "intro"),
    body: str(form, "body"),
    highlight: str(form, "highlight"),
    items: json(form, "items", [] as { title: string; text: string }[]),
    faq: json(form, "faq", [] as { q: string; a: string }[]),
    image: str(form, "image"),
    imageAlt: str(form, "imageAlt"),
    sortOrder: int(form, "sortOrder"),
    published: bool(form, "published"),
    ...seo(form),
  };
  let newId: string | null = null;
  try {
    if (id) await prisma.service.update({ where: { id }, data });
    else newId = (await prisma.service.create({ data })).id;
  } catch (e) {
    if (isUnique(e)) return { error: "Dieser URL-Slug ist bereits vergeben." };
    throw e;
  }
  refresh();
  if (newId) redirect(`/admin/leistungen/${newId}?neu=1`);
  return { message: "Leistung gespeichert." };
}

export async function deleteService(id: string) {
  await requireAdmin();
  await prisma.service.delete({ where: { id } });
  refresh();
  redirect("/admin/leistungen");
}

/* ── Blog ───────────────────────────────────────────────────── */
export async function savePost(id: string | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const title = str(form, "title");
  const slug = slugify(str(form, "slug") || title);
  const body = str(form, "body");
  if (title.length < 5) return { error: "Bitte einen aussagekräftigen Titel eingeben." };
  const dateStr = str(form, "publishedAt");
  const publishedAt = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(publishedAt.getTime())) return { error: "Ungültiges Veröffentlichungsdatum." };
  const data = {
    title,
    slug,
    excerpt: str(form, "excerpt"),
    body,
    cover: str(form, "cover"),
    coverAlt: str(form, "coverAlt"),
    categoryId: str(form, "categoryId") || null,
    author: str(form, "author") || "WIRIDA Redaktion",
    readingMinutes: readingMinutes(body),
    published: bool(form, "published"),
    publishedAt,
    ...seo(form),
  };
  let newId: string | null = null;
  try {
    if (id) await prisma.blogPost.update({ where: { id }, data });
    else newId = (await prisma.blogPost.create({ data })).id;
  } catch (e) {
    if (isUnique(e)) return { error: "Dieser URL-Slug ist bereits vergeben." };
    throw e;
  }
  refresh();
  if (newId) redirect(`/admin/blog/${newId}?neu=1`);
  return { message: data.published ? "Beitrag gespeichert und veröffentlicht." : "Entwurf gespeichert." };
}

export async function deletePost(id: string) {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id } });
  refresh();
  redirect("/admin/blog");
}

export async function saveCategory(id: string | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const name = str(form, "name");
  if (!name) return { error: "Name fehlt." };
  const data = { name, slug: slugify(str(form, "slug") || name), sortOrder: int(form, "sortOrder") };
  try {
    if (id) await prisma.blogCategory.update({ where: { id }, data });
    else await prisma.blogCategory.create({ data });
  } catch (e) {
    if (isUnique(e)) return { error: "Slug bereits vergeben." };
    throw e;
  }
  refresh();
  return { message: "Kategorie gespeichert." };
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  await prisma.blogCategory.delete({ where: { id } });
  refresh();
}

/* ── Vorher-Nachher ─────────────────────────────────────────── */
export async function saveBeforeAfter(id: string | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const data = {
    title: str(form, "title"),
    serviceSlug: str(form, "serviceSlug"),
    before: str(form, "before"),
    after: str(form, "after"),
    caption: str(form, "caption"),
    sortOrder: int(form, "sortOrder"),
    published: bool(form, "published"),
  };
  if (!data.title) return { error: "Titel fehlt." };
  if (!data.before || !data.after) return { error: "Bitte Vorher- und Nachher-Bild hinterlegen." };
  if (id) await prisma.beforeAfter.update({ where: { id }, data });
  else await prisma.beforeAfter.create({ data });
  refresh();
  return { message: "Gespeichert." };
}

export async function deleteBeforeAfter(id: string) {
  await requireAdmin();
  await prisma.beforeAfter.delete({ where: { id } });
  refresh();
}

/* ── Standorte ──────────────────────────────────────────────── */
export async function saveLocation(id: string | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const city = str(form, "city");
  if (!city) return { error: "Ort fehlt." };
  const num = (k: string) => {
    const v = Number.parseFloat(str(form, k).replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  const data = {
    name: str(form, "name") || `WIRIDA ${city}`,
    slug: slugify(str(form, "slug") || city),
    street: str(form, "street"),
    zip: str(form, "zip"),
    city,
    phone: str(form, "phone"),
    email: str(form, "email"),
    hours: str(form, "hours"),
    mapUrl: str(form, "mapUrl"),
    intro: str(form, "intro"),
    lat: num("lat"),
    lng: num("lng"),
    sortOrder: int(form, "sortOrder"),
    published: bool(form, "published"),
  };
  try {
    if (id) await prisma.location.update({ where: { id }, data });
    else await prisma.location.create({ data });
  } catch (e) {
    if (isUnique(e)) return { error: "Slug bereits vergeben." };
    throw e;
  }
  refresh();
  return { message: "Standort gespeichert." };
}

export async function deleteLocation(id: string) {
  await requireAdmin();
  await prisma.location.delete({ where: { id } });
  refresh();
}

/* ── FAQ ────────────────────────────────────────────────────── */
export async function saveFaq(id: string | null, _: State, form: FormData): Promise<State> {
  await requireAdmin();
  const data = { scope: str(form, "scope") || "home", question: str(form, "question"), answer: str(form, "answer"), sortOrder: int(form, "sortOrder"), published: bool(form, "published") };
  if (!data.question || !data.answer) return { error: "Frage und Antwort ausfüllen." };
  if (id) await prisma.faq.update({ where: { id }, data });
  else await prisma.faq.create({ data });
  refresh();
  return { message: "Gespeichert." };
}

export async function deleteFaq(id: string) {
  await requireAdmin();
  await prisma.faq.delete({ where: { id } });
  refresh();
}

/* ── Weiterleitungen ────────────────────────────────────────── */
export async function saveRedirect(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  let from = str(form, "from");
  const to = str(form, "to");
  try {
    if (/^https?:\/\//i.test(from)) from = new URL(from).pathname;
  } catch {}
  from = "/" + from.replace(/^\/+|\/+$/g, "");
  if (from === "/" || !to) return { error: "Alte und neue URL angeben." };
  if (from === to) return { error: "Quelle und Ziel sind identisch." };
  try {
    await prisma.redirect.create({ data: { from, to, permanent: str(form, "type") !== "302" } });
  } catch (e) {
    if (isUnique(e)) return { error: "Für diese URL existiert bereits eine Weiterleitung." };
    throw e;
  }
  revalidatePath("/admin/weiterleitungen");
  return { message: `Weiterleitung ${from} → ${to} angelegt.` };
}

export async function deleteRedirect(id: string) {
  await requireAdmin();
  await prisma.redirect.delete({ where: { id } });
  revalidatePath("/admin/weiterleitungen");
}

/* ── Einstellungen ──────────────────────────────────────────── */
export async function saveSettings(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const keys = SETTING_KEYS.filter((k) => form.has(k));
  await prisma.$transaction(keys.map((key) => prisma.siteSetting.upsert({ where: { key }, create: { key, value: str(form, key) }, update: { value: str(form, key) } })));
  refresh();
  return { message: "Einstellungen gespeichert." };
}

export async function changePassword(_: State, form: FormData): Promise<State> {
  const me = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 10) return { error: "Neues Passwort: mindestens 10 Zeichen." };
  if (next !== String(form.get("repeat") ?? "")) return { error: "Die neuen Passwörter stimmen nicht überein." };
  const user = await prisma.adminUser.findUnique({ where: { id: me.id } });
  if (!user || !(await verifyPassword(user.passwordHash, current))) return { error: "Aktuelles Passwort ist falsch." };
  await prisma.adminUser.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(next) } });
  return { message: "Passwort geändert." };
}
