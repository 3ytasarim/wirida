"use client";

/* Vergleich im Look des Paketbereichs (ui/pricing.tsx): Leistungen links frei, daneben drei Karten
   mit hervorgehobener Mitte. Ab lg eine echte Tabelle, darunter gestapelte Karten. */

import { motion, useMotionValue } from "motion/react";
import { useRef } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { InteractiveStarfield, type Mouse } from "@/components/ui/starfield";
import { Logo } from "@/components/site/logo";
import { W_MARK } from "@/components/site/logo-paths";
import type { Comparison } from "@/content/packages";
import { cn } from "@/lib/cn";

const rise = {
  initial: { y: 50, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true },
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

function Cta({ cta }: { cta: Comparison["cta"] }) {
  return (
    <Link href={cta.href} data-cta={cta.track} className="flex min-h-12 w-full items-center justify-center rounded-md bg-primary px-3 text-center text-sm whitespace-nowrap font-medium text-primary-foreground transition-colors hover:bg-primary/90">
      {cta.label}
    </Link>
  );
}

const side = "border-x border-border bg-background/70 px-6 text-center";

export function PartnerComparison({ id, data: C }: { id: string; data: Comparison }) {
  const ref = useRef<HTMLDivElement>(null);
  const mouse = useMotionValue<Mouse>({ x: null, y: null });
  const last = C.rows.length - 1;
  return (
    <section
      ref={ref}
      aria-labelledby={id}
      onMouseMove={(e) => mouse.set({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => mouse.set({ x: null, y: null })}
      className="relative w-full bg-background py-20 sm:py-24"
    >
      <InteractiveStarfield mousePosition={mouse} containerRef={ref} />
      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl space-y-4 text-center">
          <h2 id={id} className="text-4xl font-bold tracking-tighter text-foreground sm:text-5xl">
            {C.title}
          </h2>
          <p className="text-lg text-muted-foreground">{C.text}</p>
        </div>

        {/* Desktop */}
        <motion.div {...rise} className="mx-auto mt-24 hidden max-w-[1240px] px-4 lg:block xl:max-w-none xl:px-0">
          <table className="-mx-6 w-[calc(100%+3rem)] table-fixed border-separate border-spacing-x-6 border-spacing-y-0 text-[0.95rem] leading-6">
            <thead>
              <tr>
                <td className="w-[23%] xl:w-[188px]" />
                <th scope="col" className={cn(side, "rounded-t-2xl border-t border-b py-6 text-lg font-semibold")}>{C.columns.left}</th>
                <th scope="col" className="relative border-x-2 border-b border-x-primary border-b-border bg-background px-7 py-6 text-center text-xl font-semibold">
                  <span aria-hidden className="absolute inset-x-[-2px] -top-6 h-6 rounded-t-2xl border-x-2 border-t-2 border-primary bg-background" />
                  <span className="absolute inset-x-0 -top-6">
                    <Badge />
                  </span>
                  <Logo className="mx-auto h-auto w-40" />
                </th>
                <th scope="col" className={cn(side, "rounded-t-2xl border-t border-b py-6 text-lg font-semibold")}>{C.columns.right}</th>
                {/* Leere Gegenspalte: hält die WIRIDA-Karte ab xl genau unter der Überschrift */}
                <td className="hidden xl:table-cell xl:w-[188px]" />
              </tr>
            </thead>
            <tbody>
              {C.rows.map((r, i) => (
                <tr key={r.label}>
                  <th scope="row" className={cn("py-5 text-left text-[13px] leading-5 font-semibold text-balance text-foreground", i < last && "border-b border-border")}>{r.label}</th>
                  <td className={cn(side, "border-b py-5 text-muted-foreground", i === last && "rounded-b-2xl")}>{r.left}</td>
                  <td className={cn("border-x-2 border-x-primary bg-background px-7 py-5", i < last && "border-b border-b-border")}>
                    <Check className="mx-auto size-6 text-signal" strokeWidth={2.5} aria-hidden />
                    <span className="sr-only">Ja</span>
                  </td>
                  <td className={cn(side, "border-b py-5 text-muted-foreground", i === last && "rounded-b-2xl")}>{r.right}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2} />
                <td className="rounded-b-2xl border-x-2 border-b-2 border-primary bg-background px-7 pt-2 pb-7">
                  <Cta cta={C.cta} />
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </motion.div>

        {/* Mobil und Tablet: WIRIDA zuerst */}
        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:hidden">
          <motion.article {...rise} className="relative rounded-2xl border-2 border-primary bg-background p-7 pt-10 md:col-span-2">
            <Badge />
            <h3><Logo className="mx-auto h-auto w-44" /></h3>
            <ul className="mt-7 mb-8 space-y-4">
              {C.rows.map((r) => (
                <li key={r.label} className="flex gap-3 leading-6">
                  <Check className="size-6 shrink-0 text-signal" strokeWidth={2.5} aria-hidden />
                  {r.label}
                </li>
              ))}
            </ul>
            <Cta cta={C.cta} />
          </motion.article>
          {(["left", "right"] as const).map((k) => (
            <motion.article key={k} {...rise} className="rounded-2xl border border-border bg-background/70 p-7">
              <h3 className="text-center text-xl font-semibold">{C.columns[k]}</h3>
              <dl className="mt-6">
                {C.rows.map((r) => (
                  <div key={r.label} className="border-t border-border py-4 text-center leading-6 last:pb-0">
                    <dt className="font-semibold">{r.label}</dt>
                    <dd className="mt-1 text-muted-foreground">{r[k]}</dd>
                  </div>
                ))}
              </dl>
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  );
}
