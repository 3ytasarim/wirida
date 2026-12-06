import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ActionForm, ImageField, SeoFields, SubmitButton } from "@/components/admin/client";
import { Glass, PageHeader } from "@/components/admin/ui";
import { savePageSeo, uploadImage } from "../../actions";

export const metadata = { title: "SEO bearbeiten" };

export default async function EditPageSeo({ searchParams }: { searchParams: Promise<{ pfad?: string }> }) {
  const { pfad } = await searchParams;
  const p = pfad ? await prisma.pageSeo.findUnique({ where: { path: pfad } }) : null;
  if (!p) notFound();
  return (
    <>
      <PageHeader title={p.label} text={`SEO für ${p.path}`} back={{ href: "/admin/seiten", label: "Seiten & SEO" }} actions={<a href={p.path} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm font-semibold text-white/85 transition hover:bg-white/10">Seite öffnen ↗</a>} />
      <ActionForm action={savePageSeo.bind(null, p.path)}>
        <div className="grid gap-6 lg:grid-cols-5">
          <Glass className="p-6 lg:col-span-3">
            <SeoFields path={p.path} defaults={{ title: p.title, description: p.description, keywords: p.keywords, canonical: p.canonical, noindex: p.noindex }} />
          </Glass>
          <Glass className="space-y-5 p-6 lg:col-span-2">
            <ImageField name="ogImage" defaultValue={p.ogImage} upload={uploadImage} label="Teilen-Bild (Open Graph)" nameHint={`og-${p.label}`} hint="Empfohlen 1200 × 630 px. Leer = Standardbild." />
            <SubmitButton className="w-full">Speichern</SubmitButton>
          </Glass>
        </div>
      </ActionForm>
    </>
  );
}
