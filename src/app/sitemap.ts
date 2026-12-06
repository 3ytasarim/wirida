import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { abs } from "@/lib/seo";
import { STATIC_PAGES } from "@/content/site";

export const revalidate = 3600;

/** Dynamische Sitemap: feste Seiten, Leistungen, Standorte, Blog. noindex-Seiten werden ausgelassen. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, services, locations, posts, categories] = await Promise.all([
    prisma.pageSeo.findMany().catch(() => []),
    prisma.service.findMany({ where: { published: true, noindex: false } }).catch(() => []),
    prisma.location.findMany({ where: { published: true } }).catch(() => []),
    prisma.blogPost.findMany({ where: { published: true, noindex: false, publishedAt: { lte: new Date() } } }).catch(() => []),
    prisma.blogCategory.findMany({ include: { _count: { select: { posts: { where: { published: true } } } } } }).catch(() => []),
  ]);
  const hidden = new Set(seo.filter((s) => s.noindex).map((s) => s.path));
  const updated = new Map(seo.map((s) => [s.path, s.updatedAt]));
  return [
    ...STATIC_PAGES.filter((p) => !hidden.has(p.path)).map((p) => ({
      url: abs(p.path),
      lastModified: updated.get(p.path),
      changeFrequency: (p.path === "/" || p.path === "/blog" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: p.path === "/" ? 1 : ["/impressum", "/datenschutz"].includes(p.path) ? 0.2 : 0.8,
    })),
    ...services.map((s) => ({ url: abs(`/leistungen/${s.slug}`), lastModified: s.updatedAt, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...locations.map((l) => ({ url: abs(`/standorte/${l.slug}`), lastModified: l.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...categories.filter((c) => c._count.posts > 0).map((c) => ({ url: abs(`/blog/kategorie/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...posts.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.7, ...(p.cover ? { images: [abs(p.cover)] } : {}) })),
  ];
}
