"use client";

/* Werkstattvergleich im Look des Paketbereichs (ui/pricing.tsx): links die Vorteile, daneben drei Spalten,
   die WIRIDA-Spalte ist als Karte hervorgehoben. Eine echte Tabelle für alle Bildschirmgrößen – die Zellen
   enthalten nur Symbole und passen deshalb auch auf schmale Geräte. */

import { motion, useMotionValue } from "motion/react";
import { Fragment, useRef } from "react";
import Link from "next/link";
import { CircleCheck, CircleDashed, Clock, Layers, Wallet, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { InteractiveStarfield, type Mouse } from "@/components/ui/starfield";
import { Logo } from "@/components/site/logo";
import { W_MARK } from "@/components/site/logo-paths";
import type { Comparison } from "@/content/packages";
import { cn } from "@/lib/cn";

const ICONS: Record<Comparison["highlights"][number]["icon"], LucideIcon> = { layers: Layers, clock: Clock, wallet: Wallet };

const rise = {
  initial: { y: 50, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, amount: 0.1 },
  transition: { type: "spring", stiffness: 100, damping: 20 },
} as const;

function Badge() {
  return (
    <span aria-hidden className="absolute top-0 left-1/2 flex h-9 -translate-x-1/2 -translate-y-1/2 items-center rounded-full bg-primary px-5">
      <svg viewBox="18 22 500 200" className="w-9 fill-current text-primary-foreground">
        <path d={W_MARK} />
      </svg>
    </span>
  );
}

function Yes({ label }: { label: string }) {
  return (
    <>
      <CircleCheck className="mx-auto size-6 text-signal sm:size-7" strokeWidth={2} aria-hidden />
      <span className="sr-only">{label}</span>
    </>
  );
}

function Maybe({ label }: { label: string }) {
  return (
    <>
      <CircleDashed className="cmp-maybe mx-auto size-5 sm:size-6" strokeWidth={2} aria-hidden />
      <span className="sr-only">{label}</span>
    </>
  );
}

export function PartnerComparison({ id, data: C }: { id: string; data: Comparison }) {
  const ref = useRef<HTMLDivElement>(null);
  const mouse = useMotionValue<Mouse>({ x: null, y: null });
  const other = "px-1 text-center sm:px-4";
  const own = "border-x-2 border-x-primary bg-background px-1 text-center sm:px-6";
  return (
    <section
      ref={ref}
      aria-labelledby={id}
      onMouseMove={(e) => mouse.set({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => mouse.set({ x: null, y: null })}
      className="relative w-full bg-background py-20 sm:py-28"
    >
      <InteractiveStarfield mousePosition={mouse} containerRef={ref} />
      <Container className="cmp-wrap relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id={id} className="font-wide display-md font-semibold text-balance text-foreground uppercase">
            {C.title}
          </h2>
          <p className="mt-5 font-semiwide text-xl leading-snug font-semibold text-balance text-signal sm:text-2xl">{C.subtitle}</p>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{C.text}</p>
          <ul className="mx-auto mt-10 grid max-w-xl grid-cols-3 gap-4">
            {C.highlights.map((h) => {
              const Icon = ICONS[h.icon];
              return (
                <li key={h.label} className="flex flex-col items-center gap-3 text-sm font-semibold text-foreground sm:text-base">
                  <Icon className="size-8 text-signal" strokeWidth={1.6} aria-hidden />
                  {h.label}
                </li>
              );
            })}
          </ul>
        </div>

        <motion.div {...rise} className="mx-auto mt-16 max-w-5xl sm:mt-20">
          <h3 className="text-center font-semiwide text-xl font-semibold text-foreground sm:text-2xl">{C.heading}</h3>
          <table className="mt-14 w-full table-fixed border-separate border-spacing-0 text-[13px] leading-snug sm:text-base">
            <colgroup>
              <col />
              <col className="w-[18%] sm:w-[17%]" />
              <col className="w-[18%] sm:w-[17%]" />
              <col className="w-[22%] sm:w-[21%]" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="pb-5 text-left align-bottom font-semibold text-foreground">{C.columns.label}</th>
                <th scope="col" className={cn(other, "pb-5 align-bottom text-[11px] font-semibold text-muted-foreground sm:text-[15px]")}>{C.columns.left}</th>
                <th scope="col" className={cn(other, "pb-5 align-bottom text-[11px] font-semibold text-muted-foreground sm:text-[15px]")}>{C.columns.right}</th>
                <th scope="col" className={cn(own, "relative rounded-t-2xl border-t-2 border-t-primary pt-9 pb-5 align-bottom")}>
                  <Badge />
                  <Logo className="mx-auto h-auto w-full max-w-32" />
                </th>
              </tr>
            </thead>
            <tbody>
              {C.groups.map((g) => (
                <Fragment key={g.title}>
                  <tr>
                    <th scope="colgroup" colSpan={3} className="border-t border-border pt-7 pb-3 text-left font-semiwide text-[15px] font-semibold text-signal sm:text-lg">
                      {g.title}
                    </th>
                    <td className={cn(own, "border-t border-t-border")} />
                  </tr>
                  {g.rows.map((r) => (
                    <tr key={r}>
                      <th scope="row" className="border-t border-border py-4 pr-3 text-left font-medium text-foreground hyphens-auto" lang="de">{r}</th>
                      <td className={cn(other, "border-t border-border")}><Maybe label={C.legend.maybe} /></td>
                      <td className={cn(other, "border-t border-border")}><Maybe label={C.legend.maybe} /></td>
                      <td className={cn(own, "border-t border-t-border")}><Yes label={C.legend.yes} /></td>
                    </tr>
                  ))}
                </Fragment>
              ))}
              <tr aria-hidden>
                <td colSpan={3} className="border-t border-border" />
                <td className="h-6 rounded-b-2xl border-2 border-t border-primary border-t-border bg-background" />
              </tr>
            </tbody>
          </table>

          <div className="mt-8 flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
            <span className="flex items-center gap-2.5">
              <CircleCheck className="size-5 shrink-0 text-signal" aria-hidden /> {C.legend.yes}
            </span>
            <span className="flex items-center gap-2.5">
              <CircleDashed className="cmp-maybe size-5 shrink-0" aria-hidden /> {C.legend.maybe}
            </span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{C.legend.note}</p>

          <div className="mt-14 text-center">
            <p className="font-semiwide text-xl font-semibold text-balance text-foreground sm:text-2xl">{C.closing.title}</p>
            <p className="mt-3 text-lg font-medium text-signal">{C.closing.text}</p>
            <Link href={C.cta.href} data-cta={C.cta.track} className="mx-auto mt-8 flex min-h-12 w-full max-w-xs items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
              {C.cta.label}
            </Link>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
