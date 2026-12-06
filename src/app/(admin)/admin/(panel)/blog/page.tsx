import Link from "next/link";
import { prisma } from "@/lib/db";
import { BtnLink, Empty, Glass, PageHeader, Pill } from "@/components/admin/ui";
import { formatDate } from "@/lib/cn";

export const metadata = { title: "Blog" };

export default async function BlogAdmin() {
  const posts = await prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" }, include: { category: true } });
  const now = new Date();
  return (
    <>
      <PageHeader
        title="Blog"
        text="Ratgeber-Beiträge für SEO und KI-Suchen. Ein Beitrag pro Thema, klare Zwischenüberschriften, Fragen direkt beantworten."
        actions={
          <>
            <BtnLink href="/admin/blog/kategorien" variant="ghost">
              Kategorien
            </BtnLink>
            <BtnLink href="/admin/blog/neu">Neuer Beitrag</BtnLink>
          </>
        }
      />
      <Glass className="overflow-hidden">
        {posts.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {posts.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/blog/${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.04]">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white/[0.06]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- Admin-Vorschau */}
                    {p.cover && <img src={p.cover} alt="" className="size-full object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.title}</span>
                    <span className="block truncate text-xs text-white/45">
                      {p.category?.name ?? "Ohne Kategorie"} · {formatDate(p.publishedAt)} · /blog/{p.slug}
                    </span>
                  </span>
                  {!p.published ? <Pill>Entwurf</Pill> : p.publishedAt > now ? <Pill tone="warn">geplant</Pill> : <Pill tone="ok">online</Pill>}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Noch keine Beiträge.</Empty>
        )}
      </Glass>
    </>
  );
}
