import { notFound, permanentRedirect, redirect } from "next/navigation";
import { prisma } from "@/lib/db";

/** Unbekannte Pfade: im Admin gepflegte Weiterleitungen (301/302) prüfen, sonst 404. */
export default async function CatchAll({ params }: { params: Promise<{ rest: string[] }> }) {
  const path = "/" + (await params).rest.map(decodeURIComponent).join("/");
  const r = await prisma.redirect.findUnique({ where: { from: path } }).catch(() => null);
  if (r) {
    await prisma.redirect.update({ where: { id: r.id }, data: { hits: { increment: 1 } } }).catch(() => {});
    if (r.permanent) permanentRedirect(r.to);
    redirect(r.to);
  }
  notFound();
}
