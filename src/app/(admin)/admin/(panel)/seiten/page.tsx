import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { Glass, PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Seiten & SEO" };

function status(t: string, d: string) {
  if (!t || !d) return <Pill tone="warn">unvollständig</Pill>;
  if (t.length > 60 || d.length > 160 || d.length < 110) return <Pill tone="warn">Länge prüfen</Pill>;
  return <Pill tone="ok">gut</Pill>;
}

export default async function PagesSeo() {
  const [pages, services, posts] = await Promise.all([
    prisma.pageSeo.findMany({ orderBy: { path: "asc" } }),
    prisma.service.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" }, take: 50 }),
  ]);
  const rows = [
    ...pages.map((p) => ({ key: p.path, label: p.label, path: p.path, title: p.title, desc: p.description, noindex: p.noindex, href: `/admin/seiten/bearbeiten?pfad=${encodeURIComponent(p.path)}`, type: "Seite" })),
    ...services.map((s) => ({ key: s.id, label: s.title, path: `/leistungen/${s.slug}`, title: s.seoTitle, desc: s.seoDescription, noindex: s.noindex, href: `/admin/leistungen/${s.id}#seo`, type: "Leistung" })),
    ...posts.map((p) => ({ key: p.id, label: p.title, path: `/blog/${p.slug}`, title: p.seoTitle, desc: p.seoDescription, noindex: p.noindex, href: `/admin/blog/${p.id}#seo`, type: p.published ? "Blog" : "Blog (Entwurf)" })),
  ];
  return (
    <>
      <PageHeader title="Seiten & SEO" text="Meta Title, Description, Keywords, Canonical und Indexierung für jede Seite der Website." />
      <Glass className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-xs tracking-wider text-white/45 uppercase">
              <tr className="border-b border-white/10">
                <th className="px-5 py-3 font-semibold">Seite</th>
                <th className="px-5 py-3 font-semibold">Meta Title</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((r) => (
                <tr key={r.key} className="relative hover:bg-white/[0.04]">
                  <td className="px-5 py-3.5">
                    <Link href={r.href} className="font-medium after:absolute after:inset-0">
                      {r.label}
                    </Link>
                    <span className="block text-xs text-white/40">
                      {r.type} · {r.path}
                    </span>
                  </td>
                  <td className="max-w-sm px-5 py-3.5 text-white/65">
                    <span className="line-clamp-1">{r.title || <em className="text-white/35">automatisch</em>}</span>
                    <span className="text-xs text-white/35">
                      {r.title.length} / {r.desc.length} Zeichen
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="flex gap-1.5">
                      {status(r.title, r.desc)}
                      {r.noindex && <Pill>noindex</Pill>}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <ArrowUpRight className="ms-auto size-4 text-white/40" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Glass>
    </>
  );
}
