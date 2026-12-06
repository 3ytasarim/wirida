import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/client";
import { Field, Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { deleteLocation, saveLocation } from "../actions";

export const metadata = { title: "Standorte" };

type Loc = Awaited<ReturnType<typeof prisma.location.findMany>>[number];

function LocForm({ l, next }: { l?: Loc; next: number }) {
  return (
    <ActionForm action={saveLocation.bind(null, l?.id ?? null)} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Name">
          <input name="name" defaultValue={l?.name} placeholder="WIRIDA Tamm" className={inputCls} />
        </Field>
        <Field label="Ort *">
          <input name="city" defaultValue={l?.city} className={inputCls} />
        </Field>
        <Field label="URL-Slug" hint={`/standorte/${l?.slug ?? "…"}`}>
          <input name="slug" defaultValue={l?.slug} className={inputCls} />
        </Field>
        <Field label="Straße & Nr.">
          <input name="street" defaultValue={l?.street} className={inputCls} />
        </Field>
        <Field label="PLZ">
          <input name="zip" defaultValue={l?.zip} className={inputCls} />
        </Field>
        <Field label="Telefon (Standort)">
          <input name="phone" defaultValue={l?.phone} className={inputCls} />
        </Field>
        <Field label="E-Mail (Standort)">
          <input name="email" defaultValue={l?.email} placeholder="leer = info@wirida.de" className={inputCls} />
        </Field>
        <Field label="Breitengrad" hint="für Google (LocalBusiness-Schema)">
          <input name="lat" defaultValue={l?.lat ?? ""} placeholder="48.92" className={inputCls} />
        </Field>
        <Field label="Längengrad">
          <input name="lng" defaultValue={l?.lng ?? ""} placeholder="9.11" className={inputCls} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Öffnungszeiten" hint="Eine Zeile pro Eintrag, z. B. „Mo–Fr 08:00–18:00“">
          <textarea name="hours" defaultValue={l?.hours} rows={3} className={inputCls} />
        </Field>
        <Field label="Kurztext">
          <textarea name="intro" defaultValue={l?.intro} rows={3} className={inputCls} />
        </Field>
      </div>
      <Field label="Google-Maps-Link" hint="Optional – leer = automatische Routensuche nach Adresse.">
        <input name="mapUrl" defaultValue={l?.mapUrl} className={inputCls} />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-5">
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" name="published" defaultChecked={l?.published ?? true} className="size-4 accent-white" /> Online
          </label>
          <label className="flex items-center gap-2 text-sm">
            Reihe <input name="sortOrder" type="number" defaultValue={l?.sortOrder ?? next} className={`${inputCls} !w-20`} />
          </label>
        </div>
        <SubmitButton>{l ? "Speichern" : "Hinzufügen"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function LocationsAdmin() {
  const rows = await prisma.location.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Standorte" text="Adresse, Kontakt und Öffnungszeiten – erscheinen im Footer, auf den Standortseiten und im LocalBusiness-Schema für Google." />
      <div className="grid gap-5">
        {rows.map((l) => (
          <Glass key={l.id} className="p-6">
            <h2 className="mb-5 font-semibold">{l.name}</h2>
            <LocForm l={l} next={rows.length + 1} />
            <form action={deleteLocation.bind(null, l.id)} className="mt-3">
              <ConfirmButton>Standort löschen</ConfirmButton>
            </form>
          </Glass>
        ))}
        <Glass className="p-6">
          <h2 className="mb-5 font-semibold">Neuer Standort</h2>
          <LocForm next={rows.length + 1} />
        </Glass>
      </div>
    </>
  );
}
