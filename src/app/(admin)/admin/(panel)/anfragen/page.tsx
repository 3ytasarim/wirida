import Link from "next/link";
import { Paperclip } from "lucide-react";
import { prisma } from "@/lib/db";
import { Empty, Glass, PageHeader, StatusPill, STATUS_LABEL, fmtDateTime } from "@/components/admin/ui";
import { cn } from "@/lib/cn";

export const metadata = { title: "Anfragen" };

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const where = {
    ...(status && status in STATUS_LABEL ? { status: status as "NEW" } : { status: { not: "SPAM" as const } }),
    ...(q ? { OR: ["name", "email", "phone", "vehicle", "message"].map((k) => ({ [k]: { contains: q, mode: "insensitive" as const } })) } : {}),
  };
  const [rows, counts] = await Promise.all([
    prisma.inquiry.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 }),
    prisma.inquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const tabs = [{ key: "", label: "Alle" }, ...Object.entries(STATUS_LABEL).map(([key, label]) => ({ key, label }))];
  return (
    <>
      <PageHeader title="Anfragen" text="Schadenmeldungen und Business-Anfragen aus dem Website-Formular." />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1">
          {tabs.map((t) => (
            <Link key={t.key} href={t.key ? `/admin/anfragen?status=${t.key}` : "/admin/anfragen"} className={cn("min-h-9 rounded-xl px-3.5 py-2 text-sm font-semibold", (status ?? "") === t.key ? "bg-white/12 text-white" : "text-white/55 hover:text-white")}>
              {t.label}
              {t.key && <span className="ms-1.5 text-white/40">{count(t.key)}</span>}
            </Link>
          ))}
        </div>
        <form className="w-full sm:w-72">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Suchen …" className="min-h-10 w-full rounded-xl border border-white/10 bg-white/[0.06] px-3.5 text-sm outline-none focus:border-white/30" />
        </form>
      </div>
      <Glass className="overflow-hidden">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-xs tracking-wider text-white/45 uppercase">
                <tr className="border-b border-white/10">
                  <th className="px-5 py-3 font-semibold">Kunde</th>
                  <th className="px-5 py-3 font-semibold">Fahrzeug / Leistung</th>
                  <th className="px-5 py-3 font-semibold">Standort</th>
                  <th className="px-5 py-3 font-semibold">Eingang</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {rows.map((r) => (
                  <tr key={r.id} className="relative hover:bg-white/[0.04]">
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/anfragen/${r.id}`} className="font-medium after:absolute after:inset-0">
                        {r.name}
                      </Link>
                      <span className="block text-xs text-white/45">
                        {r.kind === "business" ? `Business${r.company ? ` · ${r.company}` : ""}` : r.phone}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-white/70">
                      {r.vehicle || "—"}
                      <span className="block text-xs text-white/45">{r.service}</span>
                    </td>
                    <td className="px-5 py-3.5 text-white/70">{r.location || "—"}</td>
                    <td className="px-5 py-3.5 text-white/60">
                      {fmtDateTime(r.createdAt)}
                      {(r.images as string[]).length > 0 && (
                        <span className="ms-2 inline-flex items-center gap-1 text-xs text-white/45">
                          <Paperclip className="size-3" />
                          {(r.images as string[]).length}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Keine Anfragen gefunden.</Empty>
        )}
      </Glass>
    </>
  );
}
