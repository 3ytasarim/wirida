import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/client";
import { Field, Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { deleteFaq, saveFaq } from "../actions";

export const metadata = { title: "FAQ" };

const SCOPES = { home: "Startseite", business: "Business" } as const;
type Row = Awaited<ReturnType<typeof prisma.faq.findMany>>[number];

function FaqForm({ f, next }: { f?: Row; next: number }) {
  return (
    <ActionForm action={saveFaq.bind(null, f?.id ?? null)} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem_6rem]">
        <Field label="Frage">
          <input name="question" defaultValue={f?.question} className={inputCls} />
        </Field>
        <Field label="Seite">
          <select name="scope" defaultValue={f?.scope ?? "home"} className={inputCls}>
            {Object.entries(SCOPES).map(([k, v]) => (
              <option key={k} value={k} className="bg-[#131418]">
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Reihe">
          <input name="sortOrder" type="number" defaultValue={f?.sortOrder ?? next} className={inputCls} />
        </Field>
      </div>
      <Field label="Antwort" hint="Kurz und direkt – wird als FAQ-Schema für Google und KI-Assistenten ausgegeben.">
        <textarea name="answer" defaultValue={f?.answer} rows={3} className={inputCls} />
      </Field>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={f?.published ?? true} className="size-4 accent-white" /> Online
        </label>
        <SubmitButton variant={f ? "ghost" : "primary"}>{f ? "Speichern" : "Hinzufügen"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

export default async function FaqAdmin() {
  const rows = await prisma.faq.findMany({ orderBy: [{ scope: "asc" }, { sortOrder: "asc" }] });
  return (
    <>
      <PageHeader title="FAQ" text="Häufige Fragen für Startseite und Business-Seite. Leistungs-FAQs pflegen Sie direkt bei der jeweiligen Leistung." />
      <div className="grid gap-4">
        {rows.map((f) => (
          <Glass key={f.id} className="p-5">
            <p className="mb-3 text-xs font-semibold tracking-wider text-white/40 uppercase">{SCOPES[f.scope as keyof typeof SCOPES] ?? f.scope}</p>
            <FaqForm f={f} next={rows.length + 1} />
            <form action={deleteFaq.bind(null, f.id)} className="mt-2">
              <ConfirmButton>Löschen</ConfirmButton>
            </form>
          </Glass>
        ))}
        <Glass className="p-5">
          <h2 className="mb-4 font-semibold">Neue Frage</h2>
          <FaqForm next={rows.length + 1} />
        </Glass>
      </div>
    </>
  );
}
