"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Media } from "@/components/ui/media";
import { cn } from "@/lib/cn";

type Item = { slug: string; title: string; shortTitle: string; tagline: string; image: string; imageAlt: string; href?: string };

/**
 * Leistungen als horizontales Panel-Akkordeon (adaptiert von 21st.dev „Collapsing Cards Accordion“).
 * Hover, Fokus oder Tippen öffnet ein Panel; die übrigen zeigen den Namen senkrecht.
 * Nur ab Desktop-Breite – darunter bleibt der nummerierte Index.
 */
export function ServiceAccordion({ items, label = "Leistungen im Überblick", className }: { items: Item[]; label?: string; className?: string }) {
  const [active, setActive] = useState(0);
  // Die geöffnete Karte zeigt ihr Bild in Farbe, die übrigen schwarzweiß (Kundenwunsch 2026-12-09)
  return (
    <ul className={cn("mt-16 hidden h-[clamp(480px,62vh,640px)] gap-2 lg:flex", className)} aria-label={label}>
      {items.map((x, i) => {
        const on = i === active;
        return (
          <li
            key={x.slug}
            onMouseEnter={() => setActive(i)}
            className={cn(
              "relative min-w-[84px] overflow-hidden bg-ink-3 transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,1,.3,1)] motion-reduce:duration-150",
              on ? "grow-[3.2]" : "grow-[0.7]",
            )}
            style={{ flexBasis: 0 }}
          >
            <Link data-theme="dark" href={x.href ?? `/leistungen/${x.slug}`} onFocus={() => setActive(i)} className="group absolute inset-0 block focus-visible:outline-offset-[-4px]">
              <div className={cn("absolute inset-0 transition-[transform,filter] duration-[900ms] ease-[cubic-bezier(.2,1,.3,1)]", on ? "scale-100 brightness-95 grayscale-0" : "scale-[1.04] brightness-[.55] grayscale")}>
                <Media src={x.image} alt={x.imageAlt || x.title} sizes="(min-width:1024px) 50vw, 1px" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/45" />

              {/* senkrechter Name im geschlossenen Zustand */}
              <span
                aria-hidden
                className={cn(
                  "absolute bottom-6 left-1/2 -translate-x-1/2 rotate-180 font-wide text-[13px] font-semibold tracking-[0.2em] whitespace-nowrap text-white/85 uppercase transition-opacity [writing-mode:vertical-rl]",
                  on ? "opacity-0 duration-100" : "opacity-100 delay-500 duration-300",
                )}
              >
                {x.shortTitle}
              </span>

              <div className="relative flex h-full flex-col p-7">
                <span className="text-[11px] font-semibold tracking-[0.25em] whitespace-nowrap text-white/70">
                  <span className={cn("transition-colors duration-500", on && "text-signal")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}> / {String(items.length).padStart(2, "0")}</span>
                </span>
                <div
                  className={cn(
                    "mt-auto max-w-xl transition-[opacity,transform] duration-500 ease-[cubic-bezier(.2,1,.3,1)]",
                    on ? "translate-y-0 opacity-100 delay-300" : "pointer-events-none translate-y-2 opacity-0 duration-150",
                  )}
                >
                  <p className="font-wide text-3xl leading-tight font-semibold uppercase xl:text-4xl">{x.title}</p>
                  <p className="mt-3 text-white/75">{x.tagline}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.18em] uppercase">
                    Mehr erfahren <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
