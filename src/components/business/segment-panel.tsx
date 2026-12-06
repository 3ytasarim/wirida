"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Building2, CarFront, ClipboardCheck, Handshake, KeyRound, ShieldCheck, Truck, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";

const ICONS = [ShieldCheck, Building2, Truck, KeyRound, CarFront, Wrench, Handshake, ClipboardCheck];
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Zielgruppen als Liste mit mitlaufendem Detail-Panel
 * (adaptiert von 21st.dev „Features With Panel“, motion).
 * Desktop: links die Liste, rechts ein klebendes Panel mit Wechsel-Animation.
 * Mobil: jede Zielgruppe als eigene Karte, ohne Panel.
 */
export function SegmentPanel({ segments }: { segments: { title: string; text: string }[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion() ?? false;
  const seg = segments[active];
  const Icon = ICONS[active % ICONS.length];

  return (
    <>
      {/* Mobil / Tablet */}
      <ul className="mt-14 grid gap-px bg-white/[0.08] sm:grid-cols-2 lg:hidden">
        {segments.map((b, i) => {
          const I = ICONS[i % ICONS.length];
          return (
            <li key={b.title} className="reveal bg-ink p-7">
              <I className="size-6 text-silver" aria-hidden />
              <h2 className="mt-6 font-semiwide text-lg font-semibold">{b.title}</h2>
              <p className="mt-2 leading-relaxed text-white/60">{b.text}</p>
            </li>
          );
        })}
      </ul>

      {/* Desktop */}
      <div className="mt-16 hidden gap-10 lg:grid lg:grid-cols-12">
        <ul className="lg:col-span-6" aria-label="Zielgruppen">
          {segments.map((b, i) => {
            const on = i === active;
            return (
              <li key={b.title} className="border-t border-white/10 last:border-b">
                <button
                  type="button"
                  aria-pressed={on}
                  aria-controls="segment-panel"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="group relative flex min-h-16 w-full items-center gap-6 py-5 text-left focus-visible:outline-offset-[-2px]"
                >
                  <span className={cn("w-8 text-xs font-semibold tracking-[0.2em] tabular-nums transition-colors duration-300", on ? "text-chrome" : "text-white/35")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className={cn("font-wide text-lg font-semibold uppercase transition-[color,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] xl:text-xl", on ? "translate-x-2 text-white" : "text-white/45 group-hover:text-white/75")}>
                    {b.title}
                  </h2>
                  {on && (
                    <motion.span
                      layoutId="segment-bar"
                      aria-hidden
                      className="absolute top-0 left-0 h-px w-full bg-gradient-to-r from-white via-white/50 to-transparent"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lg:col-span-6">
          <div id="segment-panel" aria-live="polite" className="sticky top-[calc(var(--header-h)+2rem)] min-h-[26rem] overflow-hidden border border-white/10 bg-ink-2">
            <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-80 rounded-full bg-white/[0.05] blur-3xl" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={seg.title}
                initial={reduce ? false : { opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                className="relative flex h-full min-h-[26rem] flex-col p-10 xl:p-12"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-14 place-items-center border border-white/15 bg-white/[0.03]">
                    <Icon className="size-6 text-chrome" aria-hidden />
                  </span>
                  <span className="font-wide text-7xl leading-none font-semibold text-white/[0.06]">{String(active + 1).padStart(2, "0")}</span>
                </div>
                <p lang="de" className="mt-auto font-wide text-[clamp(1rem,1.9vw,2rem)] leading-tight font-semibold uppercase hyphens-auto [overflow-wrap:break-word]">
                  <span className="text-chrome">{seg.title}</span>
                </p>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-white/65">{seg.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
