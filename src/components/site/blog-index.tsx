import Link from "next/link";
import { Container, JsonLd } from "@/components/ui/primitives";
import { BlogCard, PageHero } from "@/components/site/blocks";
import type { getCategories, getPosts } from "@/lib/data";
import { breadcrumbLd } from "@/lib/json-ld";
import { cn } from "@/lib/cn";

export function BlogIndex({ posts, categories, active, title = "WIRIDA MAGAZIN" }: { posts: Awaited<ReturnType<typeof getPosts>>; categories: Awaited<ReturnType<typeof getCategories>>; active?: string; title?: string }) {
  const crumbs = [{ name: "WIRIDA MAGAZIN", href: "/blog" }, ...(active ? [{ name: categories.find((c) => c.slug === active)?.name ?? "", href: `/blog/kategorie/${active}` }] : [])];
  return (
    <>
      <PageHero eyebrow="Magazin" title={title} subtitle="Wissen, was Ihr Auto braucht." text="Expertenwissen, praktische Tipps und Einblicke in moderne Fahrzeugtechnik." crumbs={crumbs} />
      <section className="py-16 sm:py-24">
        <Container>
          {categories.length > 0 && (
            <nav aria-label="Kategorien" className="mb-14 flex flex-wrap gap-2">
              <Link href="/blog" className={cn("min-h-11 border px-5 py-2.5 text-sm font-semibold", !active ? "border-paper bg-paper text-ink" : "border-white/15 text-white/70 hover:text-paper")}>
                Alle
              </Link>
              {categories
                .filter((c) => c._count.posts > 0)
                .map((c) => (
                  <Link key={c.slug} href={`/blog/kategorie/${c.slug}`} className={cn("min-h-11 border px-5 py-2.5 text-sm font-semibold", active === c.slug ? "border-paper bg-paper text-ink" : "border-white/15 text-white/70 hover:text-paper")}>
                    {c.name}
                  </Link>
                ))}
            </nav>
          )}
          {posts.length ? (
            <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((p, i) => (
                <BlogCard key={p.slug} p={p} priority={i < 3} />
              ))}
            </div>
          ) : (
            <p className="text-white/60">Noch keine Beiträge veröffentlicht.</p>
          )}
        </Container>
      </section>
      <JsonLd data={breadcrumbLd(crumbs.map((c) => ({ name: c.name, path: c.href })))} />
    </>
  );
}
