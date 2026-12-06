import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Circle, Clock3, ExternalLink, FileSearch, Inbox, Newspaper, Plus, ShieldCheck, SplitSquareHorizontal, TrendingUp, Wrench } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Glass, PageHeader, StatusPill, fmtDateTime, Empty, BtnLink } from "@/components/admin/ui";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Übersicht" };

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000);

/** Übersicht: Anfragen, Inhalte und SEO-Gesundheit auf einen Blick. */
export default async function Dashboard() {
  const user = await requireAdmin();
  const [newCount, openCount, monthCount, posts, drafts, latest, pages, services, s] = await Promise.all([
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.inquiry.count({ where: { status: "IN_PROGRESS" } }),
    prisma.inquiry.count({ where: { createdAt: { gte: daysAgo(30) }, status: { not: "SPAM" } } }),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.blogPost.count({ where: { published: false } }),
    prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.pageSeo.findMany(),
    prisma.service.findMany(),
    getSettings(),
  ]);

  // SEO-Check: fehlende/zu lange Titel & Beschreibungen
  const issues: { label: string; href: string; problem: string }[] = [];
  const check = (label: string, href: string, t: string, d: string) => {
    if (!t) issues.push({ label, href, problem: "Meta Title fehlt" });
    else if (t.length > 60) issues.push({ label, href, problem: `Meta Title zu lang (${t.length})` });
    if (!d) issues.push({ label, href, problem: "Meta Description fehlt" });
    else if (d.length > 160) issues.push({ label, href, problem: `Meta Description zu lang (${d.length})` });
  };
  pages.forEach((p) => check(p.label, `/admin/seiten/bearbeiten?pfad=${encodeURIComponent(p.path)}`, p.title, p.description));
  services.forEach((x) => check(x.title, `/admin/leistungen/${x.id}`, x.seoTitle, x.seoDescription));
  const checks = [
    { ok: !!s.whatsapp, label: "WhatsApp-Nummer", hint: "Ohne Nummer ist der WhatsApp-Button ausgeblendet.", href: "/admin/einstellungen" },
    { ok: !!s.phone, label: "Zentrale Telefonnummer", hint: "Erscheint im Kopf, Footer und Schema.", href: "/admin/einstellungen" },
    { ok: !!s.impressum, label: "Impressum", hint: "In Deutschland Pflicht.", href: "/admin/einstellungen#recht" },
    { ok: !!s.datenschutz, label: "Datenschutzerklärung", hint: "Pflicht (DSGVO).", href: "/admin/einstellungen#recht" },
    { ok: !!(s.heroPoster || s.heroVideo), label: "Hero-Bild / Video", hint: "Erster Eindruck der Startseite.", href: "/admin/einstellungen" },
    { ok: !!process.env.SMTP_HOST, label: "E-Mail-Versand (SMTP)", hint: "Sonst landen Anfragen nur im Panel.", href: "/admin/anfragen" },
  ];
  const done = checks.filter((c) => c.ok).length;
  const pct = Math.round((done / checks.length) * 100);

  const stats = [
    { label: "Neue Anfragen", value: newCount, href: "/admin/anfragen?status=NEW", icon: Inbox, live: newCount > 0 },
    { label: "In Bearbeitung", value: openCount, href: "/admin/anfragen?status=IN_PROGRESS", icon: Clock3 },
    { label: "Anfragen · 30 Tage", value: monthCount, href: "/admin/anfragen", icon: TrendingUp },
    { label: "Blogbeiträge", value: posts, sub: drafts ? `+ ${drafts} Entwurf` : undefined, href: "/admin/blog", icon: Newspaper },
  ];
  const quick = [
    { label: "Neue Leistung", href: "/admin/leistungen/neu", icon: Wrench },
    { label: "Neuer Blogbeitrag", href: "/admin/blog/neu", icon: Newspaper },
    { label: "Vorher-Nachher", href: "/admin/vorher-nachher", icon: SplitSquareHorizontal },
    { label: "Seiten & SEO", href: "/admin/seiten", icon: FileSearch },
  ];
  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("de-DE", { hour: "numeric", hour12: false, timeZone: "Europe/Berlin" }).format(now));
  const greet = hour < 11 ? "Guten Morgen" : hour < 18 ? "Guten Tag" : "Guten Abend";
  const today = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" }).format(now);

  return (
    <>
      <PageHeader title={`${greet}, ${user.name.split(" ")[0]}`} text={`${today} · Alles Wichtige auf einen Blick.`} actions={<BtnLink href="/admin/blog/neu"><Plus className="size-4" aria-hidden />Neuer Blogbeitrag</BtnLink>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((st) => (
          <Link key={st.label} href={st.href} className="group block rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <Glass className="h-full overflow-hidden p-5 transition duration-300 group-hover:-translate-y-0.5 group-hover:border-white/20">
              <span aria-hidden className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-white/[0.06] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
                  <st.icon className="size-[18px] text-white/70" aria-hidden />
                </span>
                {st.live ? (
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-white/70 uppercase">
                    <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-white/70 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-white" /></span>
                    Neu
                  </span>
                ) : (
                  <ArrowUpRight className="size-4 text-white/25 transition group-hover:rotate-45 group-hover:text-white/70" aria-hidden />
                )}
              </div>
              <p className="mt-6 font-wide text-5xl leading-none font-semibold tabular-nums"><span className="text-chrome">{st.value}</span></p>
              <p className="mt-2.5 text-sm text-white/55">
                {st.label}
                {st.sub && <span className="text-white/35"> {st.sub}</span>}
              </p>
            </Glass>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Glass className="overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
            <h2>Letzte Anfragen</h2>
            <Link href="/admin/anfragen" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm text-white/55 hover:text-white">
              Alle <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {latest.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {latest.map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/anfragen/${q.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-white/[0.04]">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-xs font-semibold text-white/70">{q.name.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{q.name}</span>
                      <span className="block truncate text-xs text-white/45">
                        {[q.vehicle, q.service, q.location].filter(Boolean).join(" · ") || q.email} · {fmtDateTime(q.createdAt)}
                      </span>
                    </span>
                    <StatusPill status={q.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={Inbox}>Noch keine Anfragen. Neue Schadenmeldungen von der Website erscheinen hier sofort.</Empty>
          )}
        </Glass>

        <Glass className="overflow-hidden lg:col-span-2">
          <div className="border-b border-white/[0.07] px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <h2>Bereit für den Livegang</h2>
              <span className="font-wide text-sm font-semibold tabular-nums"><span className="text-chrome">{done}/{checks.length}</span></span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]" role="progressbar" aria-label="Livegang-Fortschritt" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-gradient-to-r from-[#8d9096] via-white to-[#c9cbd0] shadow-[0_0_12px_rgb(255_255_255/0.5)]" style={{ width: `${Math.max(pct, 3)}%` }} />
            </div>
          </div>
          <ul className="divide-y divide-white/[0.06]">
            {checks.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="group flex items-center gap-3 px-5 py-3 transition hover:bg-white/[0.04]">
                  {c.ok ? (
                    <CheckCircle2 className="size-[18px] shrink-0 text-emerald-300" aria-label="erledigt" />
                  ) : (
                    <Circle className="size-[18px] shrink-0 text-amber-200/70" aria-label="offen" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={c.ok ? "block text-sm text-white/45 line-through decoration-white/20" : "block text-sm font-medium"}>{c.label}</span>
                    {!c.ok && <span className="block truncate text-xs text-white/40">{c.hint}</span>}
                  </span>
                  {!c.ok && <ArrowUpRight className="size-4 shrink-0 text-white/25 transition group-hover:rotate-45 group-hover:text-white/70" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </Glass>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Glass className="overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
            <h2>SEO-Check</h2>
            <Link href="/admin/seiten" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm text-white/55 hover:text-white">
              Seiten <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {issues.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {issues.slice(0, 8).map((i, k) => (
                <li key={k}>
                  <Link href={i.href} className="group flex items-center justify-between gap-3 px-5 py-3 text-sm transition hover:bg-white/[0.04]">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{i.label}</span>
                      <span className="text-xs text-amber-200/80">{i.problem}</span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-white/30 transition group-hover:rotate-45 group-hover:text-white/70" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={ShieldCheck}>Alle Titel und Beschreibungen sind gepflegt – sauber für Google und KI-Suche.</Empty>
          )}
        </Glass>

        <Glass className="p-5 lg:col-span-2">
          <h2>Schnellzugriff</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {quick.map((x) => (
              <Link key={x.href} href={x.href} className="group flex min-h-24 flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 transition hover:border-white/25 hover:bg-white/[0.07]">
                <x.icon className="size-[18px] text-white/50 transition group-hover:text-white" aria-hidden />
                <span className="text-sm font-medium leading-tight">{x.label}</span>
              </Link>
            ))}
          </div>
          <a href="/" target="_blank" rel="noopener" className="mt-2.5 flex min-h-11 items-center justify-between rounded-2xl border border-white/[0.08] px-3.5 text-sm text-white/60 transition hover:border-white/25 hover:text-white">
            Website ansehen <ExternalLink className="size-4" aria-hidden />
          </a>
        </Glass>
      </div>
    </>
  );
}
