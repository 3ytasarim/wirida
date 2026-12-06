import { BlogIndex } from "@/components/site/blog-index";
import { getCategories, getPageSeo, getPosts } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata() {
  const seo = await getPageSeo("/blog");
  return buildMetadata({ path: "/blog", ...seo, image: seo.ogImage || undefined });
}

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([getPosts(), getCategories()]);
  return <BlogIndex posts={posts} categories={categories} />;
}
