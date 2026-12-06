import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, ImageField, MarkdownEditor, SeoFields, SubmitButton, TitleSlugFields } from "@/components/admin/client";
import { Field, Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { deletePost, previewMarkdown, savePost, uploadImage } from "../../actions";

export const metadata = { title: "Beitrag bearbeiten" };

const toLocal = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ neu?: string }> }) {
  const { id } = await params;
  const isNew = id === "neu";
  const [p, categories] = await Promise.all([isNew ? null : prisma.blogPost.findUnique({ where: { id } }), prisma.blogCategory.findMany({ orderBy: { sortOrder: "asc" } })]);
  if (!isNew && !p) notFound();
  const created = (await searchParams).neu;
  return (
    <>
      <PageHeader title={p?.title ?? "Neuer Beitrag"} back={{ href: "/admin/blog", label: "Blog" }} actions={p?.published && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm font-semibold text-white/85 transition hover:bg-white/10">Auf Website ansehen ↗</a>} />
      {created && <p className="mb-5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">Beitrag angelegt.</p>}
      <ActionForm action={savePost.bind(null, p?.id ?? null)}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Glass className="grid gap-5 p-6">
              <TitleSlugFields defaultTitle={p?.title ?? ""} defaultSlug={p?.slug ?? ""} prefix="/blog/" />
              <Field label="Kurzfassung / Teaser" hint="2–3 Sätze. Erscheint in der Übersicht und als Fallback-Description.">
                <textarea name="excerpt" defaultValue={p?.excerpt} rows={3} className={inputCls} />
              </Field>
            </Glass>
            <Glass className="p-6">
              <h2 className="mb-4 font-semibold">Inhalt</h2>
              <MarkdownEditor name="body" defaultValue={p?.body ?? ""} rows={24} preview={previewMarkdown} />
            </Glass>
            <Glass id="seo" className="scroll-mt-6 p-6">
              <h2 className="mb-4 font-semibold">SEO</h2>
              <SeoFields path={`/blog/${p?.slug ?? "…"}`} defaults={{ title: p?.seoTitle ?? "", description: p?.seoDescription ?? "", keywords: p?.seoKeywords ?? "", canonical: p?.canonical ?? "", noindex: p?.noindex ?? false }} fallbackTitle={p?.title} fallbackDescription={p?.excerpt} />
            </Glass>
          </div>
          <div className="space-y-6">
            <Glass className="sticky top-6 space-y-5 p-6">
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" name="published" defaultChecked={p?.published ?? false} className="size-4 accent-white" /> Veröffentlicht
              </label>
              <Field label="Veröffentlichungsdatum" hint="Zukünftiges Datum = geplante Veröffentlichung.">
                <input type="datetime-local" name="publishedAt" defaultValue={toLocal(p?.publishedAt ?? new Date())} className={inputCls} />
              </Field>
              <Field label="Kategorie">
                <select name="categoryId" defaultValue={p?.categoryId ?? ""} className={inputCls}>
                  <option value="" className="bg-[#131418]">
                    Ohne Kategorie
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#131418]">
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Autor">
                <input name="author" defaultValue={p?.author ?? "WIRIDA Redaktion"} className={inputCls} />
              </Field>
              <ImageField name="cover" defaultValue={p?.cover} upload={uploadImage} nameHint={p?.slug ?? "blog"} label="Titelbild" hint="16:9, mind. 1600 px breit." />
              <Field label="Bild-Alternativtext">
                <input name="coverAlt" defaultValue={p?.coverAlt} className={inputCls} />
              </Field>
              <SubmitButton className="w-full">Speichern</SubmitButton>
            </Glass>
          </div>
        </div>
      </ActionForm>
      {p && (
        <form action={deletePost.bind(null, p.id)} className="mt-8">
          <ConfirmButton>Beitrag löschen</ConfirmButton>
        </form>
      )}
    </>
  );
}
