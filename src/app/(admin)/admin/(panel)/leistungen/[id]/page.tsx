import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, ImageField, MarkdownEditor, RepeaterField, SeoFields, SubmitButton, TitleSlugFields } from "@/components/admin/client";
import { Field, Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { deleteService, previewMarkdown, saveService, uploadImage } from "../../actions";

export const metadata = { title: "Leistung bearbeiten" };

export default async function EditService({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ neu?: string }> }) {
  const { id } = await params;
  const isNew = id === "neu";
  const s = isNew ? null : await prisma.service.findUnique({ where: { id } });
  if (!isNew && !s) notFound();
  const created = (await searchParams).neu;
  const count = await prisma.service.count();
  return (
    <>
      <PageHeader title={s?.title ?? "Neue Leistung"} back={{ href: "/admin/leistungen", label: "Leistungen" }} actions={s && <a href={`/leistungen/${s.slug}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm font-semibold text-white/85 transition hover:bg-white/10">Auf Website ansehen ↗</a>} />
      {created && <p className="mb-5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">Leistung angelegt.</p>}
      <ActionForm action={saveService.bind(null, s?.id ?? null)}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Glass className="grid gap-5 p-6">
              <TitleSlugFields defaultTitle={s?.title ?? ""} defaultSlug={s?.slug ?? ""} prefix="/leistungen/" />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Kurztitel" hint="Für Menüs und Laufband">
                  <input name="shortTitle" defaultValue={s?.shortTitle} className={inputCls} />
                </Field>
                <Field label="Claim / Tagline">
                  <input name="tagline" defaultValue={s?.tagline} className={inputCls} />
                </Field>
              </div>
              <Field label="Einleitung" hint="Erscheint im Seitenkopf – 1 bis 2 Sätze.">
                <textarea name="intro" defaultValue={s?.intro} rows={3} className={inputCls} />
              </Field>
            </Glass>
            <Glass className="p-6">
              <h2 className="mb-4 font-semibold">Haupttext</h2>
              <MarkdownEditor name="body" defaultValue={s?.body ?? ""} preview={previewMarkdown} />
              <Field label="Hinweis-Block (optional)" className="mt-5">
                <textarea name="highlight" defaultValue={s?.highlight} rows={2} className={inputCls} />
              </Field>
            </Glass>
            <Glass className="p-6">
              <h2 className="mb-4 font-semibold">Leistungsumfang</h2>
              <RepeaterField name="items" defaultValue={(s?.items as Record<string, string>[]) ?? []} fields={[{ key: "title", label: "Leistung" }, { key: "text", label: "Kurzbeschreibung", long: true }]} addLabel="Leistung hinzufügen" />
            </Glass>
            <Glass className="p-6">
              <h2 className="mb-4 font-semibold">FAQ (erscheint mit FAQ-Schema)</h2>
              <RepeaterField name="faq" defaultValue={(s?.faq as Record<string, string>[]) ?? []} fields={[{ key: "q", label: "Frage" }, { key: "a", label: "Antwort", long: true }]} addLabel="Frage hinzufügen" />
            </Glass>
            <Glass id="seo" className="scroll-mt-6 p-6">
              <h2 className="mb-4 font-semibold">SEO</h2>
              <SeoFields path={`/leistungen/${s?.slug ?? "…"}`} defaults={{ title: s?.seoTitle ?? "", description: s?.seoDescription ?? "", keywords: s?.seoKeywords ?? "", canonical: s?.canonical ?? "", noindex: s?.noindex ?? false }} fallbackTitle={s?.title} fallbackDescription={s?.intro} />
            </Glass>
          </div>
          <div className="space-y-6">
            <Glass className="sticky top-6 space-y-5 p-6">
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" name="published" defaultChecked={s?.published ?? true} className="size-4 accent-white" /> Online
              </label>
              <Field label="Reihenfolge">
                <input name="sortOrder" type="number" defaultValue={s?.sortOrder ?? count + 1} className={inputCls} />
              </Field>
              <ImageField name="image" defaultValue={s?.image} upload={uploadImage} nameHint={s?.slug ?? "leistung"} label="Titelbild" hint="Querformat, mind. 1920 px breit." />
              <Field label="Bild-Alternativtext">
                <input name="imageAlt" defaultValue={s?.imageAlt} className={inputCls} />
              </Field>
              <SubmitButton className="w-full">Speichern</SubmitButton>
            </Glass>
          </div>
        </div>
      </ActionForm>
      {s && (
        <form action={deleteService.bind(null, s.id)} className="mt-8">
          <ConfirmButton message="Leistung endgültig löschen? Die Seite ist danach nicht mehr erreichbar – ggf. Weiterleitung anlegen.">Leistung löschen</ConfirmButton>
        </form>
      )}
    </>
  );
}
