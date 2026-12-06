import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowLeft, Sparkles, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { AdminCrumb } from "./crumb";

/** Admin: Glas-Panel. */
export function Glass({ children, className, ...rest }: { children: ReactNode; className?: string } & ComponentProps<"div">) {
  return (
    <div className={cn("adm-glass relative rounded-[22px]", className)} {...rest}>
      {children}
    </div>
  );
}

/** Seitenkopf: Ortsangabe, breiter Chrom-Titel, Chrom-Haarlinie darunter. */
export function PageHeader({ title, text, actions, back }: { title: string; text?: string; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="relative mb-9 pb-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {back ? (
          <Link href={back.href} className="group inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] ps-2 pe-3.5 text-xs font-semibold text-white/60 transition hover:border-white/25 hover:text-white">
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
            {back.label}
          </Link>
        ) : (
          <AdminCrumb />
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 lang="de" className="font-wide text-[clamp(1.6rem,3.2vw,2.6rem)] leading-[1.02] font-semibold tracking-[-0.02em] uppercase hyphens-auto [overflow-wrap:anywhere]">
            <span className="text-chrome">{title}</span>
          </h1>
          {text && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55">{text}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-white/35 via-white/10 to-transparent" />
    </header>
  );
}

export const inputCls =
  "w-full min-h-11 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/35 focus:bg-white/[0.09] focus:ring-4 focus:ring-white/10";

export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-semibold tracking-wider text-white/55 uppercase">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-white/40">{hint}</span>}
    </label>
  );
}

export const btnCls = {
  primary: "bg-gradient-to-b from-white to-[#d9dbdf] text-[#0a0b0d] shadow-[0_10px_30px_-14px_rgb(255_255_255/0.6)] hover:brightness-105",
  ghost: "border border-white/10 bg-white/[0.05] text-white/85 hover:bg-white/10",
  danger: "border border-red-400/25 bg-red-500/10 text-red-200 hover:bg-red-500/20",
};

export function BtnLink({ href, children, variant = "primary", target }: { href: string; children: ReactNode; variant?: "primary" | "ghost"; target?: string }) {
  return (
    <Link href={href} target={target} className={cn("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition", btnCls[variant])}>
      {children}
    </Link>
  );
}

const STATUS: Record<string, string> = {
  NEW: "bg-sky-500/15 text-sky-200 border-sky-400/25",
  IN_PROGRESS: "bg-amber-500/15 text-amber-200 border-amber-400/25",
  DONE: "bg-emerald-500/15 text-emerald-200 border-emerald-400/25",
  SPAM: "bg-white/5 text-white/50 border-white/10",
};
export const STATUS_LABEL: Record<string, string> = { NEW: "Neu", IN_PROGRESS: "In Bearbeitung", DONE: "Erledigt", SPAM: "Spam" };

export function StatusPill({ status }: { status: string }) {
  return <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", STATUS[status])}>{STATUS_LABEL[status] ?? status}</span>;
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "ok" | "warn" | "muted" }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "ok" && "border-emerald-400/25 bg-emerald-500/10 text-emerald-200",
        tone === "warn" && "border-amber-400/25 bg-amber-500/10 text-amber-200",
        tone === "muted" && "border-white/10 bg-white/5 text-white/55",
      )}
    >
      {children}
    </span>
  );
}

export function Empty({ children, icon: Icon = Sparkles }: { children: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
      <span className="relative grid size-14 place-items-center rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.01] shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]">
        <Icon className="size-5 text-white/45" aria-hidden />
      </span>
      <p className="max-w-xs text-sm leading-relaxed text-white/45">{children}</p>
    </div>
  );
}

export const fmtDateTime = (d: Date) => new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" }).format(d);
