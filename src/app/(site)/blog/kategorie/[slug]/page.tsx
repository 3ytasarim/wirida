import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/site/blog-index";
import { getCategories, getPosts } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = (await getCategories()).find((x) => x.slug === slug);
  if (!c) return {};
  return buildMetadata({ path: `/blog/kategorie/${slug}`, title: `${c.name} – WIRIDA MAGAZIN`, description: `Beiträge zum Thema ${c.name}: Tipps und Wissen von WIRIDA.` });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, posts] = await Promise.all([getCategories(), getPosts({ category: slug })]);
  const c = categories.find((x) => x.slug === slug);
  if (!c) notFound();
  return <BlogIndex posts={posts} categories={categories} active={slug} title={`${c.name}.`} />;
}
