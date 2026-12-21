import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/client";
import { Field, Glass, PageHeader, StatusPill, STATUS_LABEL, fmtDateTime, inputCls } from "@/components/admin/ui";
import { deleteInquiry, updateInquiry } from "../../actions";
import { isFahrzeugschein } from "@/lib/uploads";

export const metadata = { title: "Anfrage" };

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = await prisma.inquiry.findUnique({ where: { id } });
  if (!q) notFound();
  if (q.status === "NEW") await prisma.inquiry.update({ where: { id }, data: { status: "IN_PROGRESS" } });
  const all = q.images as string[];
  const schein = all.find(isFahrzeugschein);
  const images = all.filter((x) => !isFahrzeugschein(x));
  const wa = q.phone.replace(/\D/g, "").replace(/^0/, "49");
  const rows = [
    ["Art", q.kind === "business" ? "Business-Anfrage" : "Schadenmeldung"],
    ["Firma", q.company],
    ["Fahrzeug", q.vehicle],
    ["Leistung", q.service],
    ["Standort", q.location],
    ["Eingang", fmtDateTime(q.createdAt)],
    ["E-Mail-Versand", q.mailSent ? "an info@wirida.de gesendet" : "nicht gesendet (SMTP fehlt)"],
  ].filter(([, v]) => v);
  return (
    <>
      <PageHeader title={q.name} back={{ href: "/admin/anfragen", label: "Anfragen" }} actions={<StatusPill status={q.status === "NEW" ? "IN_PROGRESS" : q.status} />} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Glass className="p-6">
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${q.phone}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm hover:bg-white/10">
                <Phone className="size-4" /> {q.phone}
              </a>
              <a href={`mailto:${q.email}?subject=${encodeURIComponent("Ihre Anfrage bei WIRIDA")}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-sm hover:bg-white/10">
                <Mail className="size-4" /> {q.email}
              </a>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 text-sm text-emerald-200 hover:bg-emerald-500/20">
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </div>
            <dl className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs tracking-wider text-white/45 uppercase">{k}</dt>
                  <dd className="mt-0.5 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed whitespace-pre-wrap text-white/85">{q.message}</p>
          </Glass>
          {schein && (
            <Glass className="p-6">
              <h2 className="font-semibold">Fahrzeugschein</h2>
              <a href={`/admin/datei/${schein}`} target="_blank" className="mt-4 block overflow-hidden rounded-xl border border-white/10 bg-black sm:max-w-md">
                {/* eslint-disable-next-line @next/next/no-img-element -- privates Kundendokument, nur für Admins */}
                <img src={`/admin/datei/${schein}`} alt="Fahrzeugschein" className="w-full object-contain" />
              </a>
            </Glass>
          )}
          {images.length > 0 && (
            <Glass className="p-6">
              <h2 className="font-semibold">Schadenbilder ({images.length})</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((src, i) => (
                  <a key={src} href={`/admin/datei/${src}`} target="_blank" className="relative block aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element -- privates Kundenbild, nur für Admins */}
                    <img src={`/admin/datei/${src}`} alt={`Schadenbild ${i + 1}`} className="size-full object-cover transition hover:scale-105" />
                  </a>
                ))}
              </div>
            </Glass>
          )}
        </div>
        <div className="space-y-6">
          <Glass className="p-6">
            <ActionForm action={updateInquiry.bind(null, q.id)} className="space-y-4">
              <Field label="Status">
                <select name="status" defaultValue={q.status === "NEW" ? "IN_PROGRESS" : q.status} className={inputCls}>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => (
                    <option key={k} value={k} className="bg-[#131418]">
                      {v}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Interne Notiz">
                <textarea name="note" defaultValue={q.note ?? ""} rows={5} className={inputCls} />
              </Field>
              <SubmitButton className="w-full">Speichern</SubmitButton>
            </ActionForm>
          </Glass>
          <form action={deleteInquiry.bind(null, q.id)}>
            <ConfirmButton message="Anfrage inkl. aller Bilder endgültig löschen?" className="w-full">
              Anfrage löschen (DSGVO)
            </ConfirmButton>
          </form>
          {q.sourceUrl && <p className="text-xs break-all text-white/35">Quelle: {q.sourceUrl}</p>}
        </div>
      </div>
    </>
  );
}
