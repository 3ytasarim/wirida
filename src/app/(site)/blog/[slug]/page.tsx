import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow, JsonLd } from "@/components/ui/primitives";
import { Media } from "@/components/ui/media";
import { BlogCard, CtaBand } from "@/components/site/blocks";
import { getPost, getPosts } from "@/lib/data";
import { getSettings, whatsappLink } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { headings, renderMarkdown } from "@/lib/markdown";
import { articleLd, breadcrumbLd } from "@/lib/json-ld";
import { formatDate } from "@/lib/cn";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug);
  if (!p) return {};
  return buildMetadata({
    path: `/blog/${p.slug}`,
    title: p.seoTitle || p.title,
    description: p.seoDescription || p.excerpt,
    keywords: p.seoKeywords,
    canonical: p.canonical,
    noindex: p.noindex,
    image: p.cover || undefined,
    imageAlt: p.coverAlt || p.title,
    type: "article",
    publishedTime: p.publishedAt.toISOString(),
    modifiedTime: p.updatedAt.toISOString(),
  });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all, s] = await Promise.all([getPost(slug), getPosts({ take: 4 }), getSettings()]);
  if (!p) notFound();
  const toc = headings(p.body);
  const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);

  return (
    <>
      <article>
        <header className="pt-[calc(var(--header-h)+56px)] pb-12 sm:pb-16">
          <Container className="max-w-5xl">
            <nav aria-label="Brotkrumen" className="fade-in text-xs tracking-[0.18em] text-white/50 uppercase">
              <Link href="/" className="hover:text-paper">
                Start
              </Link>{" "}
              /{" "}
              <Link href="/blog" className="hover:text-paper">
                WIRIDA MAGAZIN
              </Link>
              {p.category && (
                <>
                  {" "}
                  /{" "}
                  <Link href={`/blog/kategorie/${p.category.slug}`} className="hover:text-paper">
                    {p.category.name}
                  </Link>
                </>
              )}
            </nav>
            <h1 className="fade-in mt-8 font-semiwide text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl" style={{ ["--d" as string]: "60ms" }}>
              {p.title}
            </h1>
            <p className="fade-in mt-6 max-w-3xl text-xl leading-relaxed text-white/65" style={{ ["--d" as string]: "140ms" }}>
              {p.excerpt}
            </p>
            <p className="fade-in mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/50" style={{ ["--d" as string]: "200ms" }}>
              <span>Autor: {p.author}</span>
              <span>
                Veröffentlicht am <time dateTime={p.publishedAt.toISOString()}>{formatDate(p.publishedAt)}</time>
              </span>
              {p.updatedAt.getTime() - p.publishedAt.getTime() > 86400000 && (
                <span>
                  Aktualisiert am <time dateTime={p.updatedAt.toISOString()}>{formatDate(p.updatedAt)}</time>
                </span>
              )}
              <span>Lesedauer: {p.readingMinutes} Min.</span>
            </p>
          </Container>
        </header>
        {p.cover && (
          <Container className="max-w-6xl">
            <div className="relative aspect-[16/9] overflow-hidden bg-ink-3">
              <Media src={p.cover} alt={p.coverAlt || p.title} priority sizes="(min-width:1200px) 1150px, 100vw" />
            </div>
          </Container>
        )}
        <Container className="grid max-w-6xl gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_17rem]">
          <div className="prose-w max-w-3xl" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.body) }} />
          {toc.length > 2 && (
            <aside className="hidden lg:block">
              <nav aria-label="Inhalt" className="sticky top-[calc(var(--header-h)+24px)] border-l border-white/10 pl-6">
                <Eyebrow className="mb-5">Inhalt</Eyebrow>
                <ol className="space-y-2.5 text-sm text-white/60">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="hover:text-paper">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          )}
        </Container>
      </article>

      {related.length > 0 && (
        <section className="border-t border-white/[0.08] py-20 sm:py-28">
          <Container>
            <h2 className="font-wide display-md font-semibold uppercase">Verwandte Beiträge</h2>
            <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <BlogCard key={r.slug} p={r} />
              ))}
            </div>
          </Container>
        </section>
      )}
      <CtaBand whatsapp={whatsappLink(s)} />
      <JsonLd data={articleLd(p)} />
      <JsonLd data={breadcrumbLd([{ name: "WIRIDA MAGAZIN", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }])} />
    </>
  );
}
