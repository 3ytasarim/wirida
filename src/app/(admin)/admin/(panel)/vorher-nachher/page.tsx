import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, ImageField, SubmitButton } from "@/components/admin/client";
import { Field, Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { deleteBeforeAfter, saveBeforeAfter, uploadImage } from "../actions";

export const metadata = { title: "Vorher-Nachher" };

type Row = Awaited<ReturnType<typeof prisma.beforeAfter.findMany>>[number];

function PairForm({ r, services, next }: { r?: Row; services: { slug: string; title: string }[]; next: number }) {
  return (
    <ActionForm action={saveBeforeAfter.bind(null, r?.id ?? null)} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <ImageField name="before" defaultValue={r?.before} upload={uploadImage} label="Vorher" nameHint={`${r?.title ?? "vorher"}-vorher`} />
        <ImageField name="after" defaultValue={r?.after} upload={uploadImage} label="Nachher" nameHint={`${r?.title ?? "nachher"}-nachher`} />
      </div>
      <div className="grid gap-5 sm:grid-cols-[2fr_1.5fr_6rem]">
        <Field label="Titel">
          <input name="title" defaultValue={r?.title} placeholder="z. B. Diamond-Cut-Felge, Bordsteinschaden" className={inputCls} />
        </Field>
        <Field label="Leistung">
          <select name="serviceSlug" defaultValue={r?.serviceSlug ?? ""} className={inputCls}>
            <option value="" className="bg-[#131418]">
              Allgemein
            </option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug} className="bg-[#131418]">
                {s.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Reihe">
          <input name="sortOrder" type="number" defaultValue={r?.sortOrder ?? next} className={inputCls} />
        </Field>
      </div>
      <Field label="Bildunterschrift">
        <input name="caption" defaultValue={r?.caption} className={inputCls} />
      </Field>
      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={r?.published ?? true} className="size-4 accent-white" /> Online
        </label>
        <SubmitButton>{r ? "Speichern" : "Hinzufügen"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function BeforeAfterAdmin() {
  const [rows, services] = await Promise.all([prisma.beforeAfter.findMany({ orderBy: { sortOrder: "asc" } }), prisma.service.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, title: true } })]);
  return (
    <>
      <PageHeader title="Vorher-Nachher" text="Vergleiche mit Schieberegler. Erscheinen auf der jeweiligen Leistungsseite; CNC-Felgen-Vergleiche zusätzlich auf der Startseite." />
      <div className="grid gap-5">
        {rows.map((r) => (
          <Glass key={r.id} className="p-6">
            <PairForm r={r} services={services} next={rows.length + 1} />
            <form action={deleteBeforeAfter.bind(null, r.id)} className="mt-3">
              <ConfirmButton>Löschen</ConfirmButton>
            </form>
          </Glass>
        ))}
        <Glass className="p-6">
          <h2 className="mb-5 font-semibold">Neuer Vergleich</h2>
          <PairForm services={services} next={rows.length + 1} />
        </Glass>
      </div>
    </>
  );
}
