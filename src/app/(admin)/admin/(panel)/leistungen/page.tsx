import Link from "next/link";
import { prisma } from "@/lib/db";
import { BtnLink, Glass, PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Leistungen" };

export default async function ServicesAdmin() {
  const rows = await prisma.service.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Leistungen" text="Die Geschäftsbereiche der Website – Texte, Leistungsumfang, Bilder, FAQ und SEO." actions={<BtnLink href="/admin/leistungen/neu">Neue Leistung</BtnLink>} />
      <div className="grid gap-3">
        {rows.map((r) => (
          <Link key={r.id} href={`/admin/leistungen/${r.id}`}>
            <Glass className="flex items-center gap-4 p-4 transition hover:bg-white/[0.08]">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-sm font-semibold tabular-nums">{String(r.sortOrder).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{r.title}</span>
                <span className="block truncate text-sm text-white/50">{r.tagline}</span>
              </span>
              <span className="hidden gap-1.5 sm:flex">
                {!r.image && <Pill tone="warn">kein Bild</Pill>}
                {r.published ? <Pill tone="ok">online</Pill> : <Pill>offline</Pill>}
              </span>
            </Glass>
          </Link>
        ))}
      </div>
    </>
  );
}
