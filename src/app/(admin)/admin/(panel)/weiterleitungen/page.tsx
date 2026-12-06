import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/client";
import { Empty, Glass, PageHeader, Pill, inputCls } from "@/components/admin/ui";
import { deleteRedirect, saveRedirect } from "../actions";

export const metadata = { title: "Weiterleitungen" };

export default async function RedirectsAdmin() {
  const rows = await prisma.redirect.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Weiterleitungen" text="Alte URLs (z. B. der bisherigen Website) per 301 auf neue Seiten umleiten – so bleiben Rankings und Backlinks erhalten." />
      <Glass className="mb-6 p-5">
        <ActionForm action={saveRedirect} className="grid gap-3 sm:grid-cols-[1fr_1fr_8rem_auto]">
          <input name="from" placeholder="/alte-seite" className={inputCls} aria-label="Alte URL" />
          <input name="to" placeholder="/leistungen/smart-repair" className={inputCls} aria-label="Ziel" />
          <select name="type" className={inputCls} aria-label="Typ">
            <option value="301" className="bg-[#131418]">
              301 dauerhaft
            </option>
            <option value="302" className="bg-[#131418]">
              302 temporär
            </option>
          </select>
          <SubmitButton>Anlegen</SubmitButton>
        </ActionForm>
      </Glass>
      <Glass className="overflow-hidden">
        {rows.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                <code className="text-white/80">{r.from}</code>
                <span className="text-white/35">→</span>
                <code className="flex-1 text-white/80">{r.to}</code>
                <Pill>{r.permanent ? "301" : "302"}</Pill>
                <span className="text-xs text-white/40">{r.hits} Aufrufe</span>
                <form action={deleteRedirect.bind(null, r.id)}>
                  <ConfirmButton className="!min-h-8 !px-3">✕</ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Noch keine Weiterleitungen.</Empty>
        )}
      </Glass>
    </>
  );
}
