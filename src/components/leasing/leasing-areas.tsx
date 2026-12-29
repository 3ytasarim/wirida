"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { LEASING_AREAS } from "@/content/leasing";
import { cn } from "@/lib/cn";

/** „Gebrauchsspur oder Schaden?“: Bereich wählen, Foto und beide Listen wechseln. Alle Inhalte stehen im HTML. */
export function LeasingAreas() {
  const [active, setActive] = useState(0);
  const uid = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = LEASING_AREAS.length;

  const onKeyDown = (e: KeyboardEvent) => {
    const next = { ArrowRight: (active + 1) % n, ArrowDown: (active + 1) % n, ArrowLeft: (active - 1 + n) % n, ArrowUp: (active - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="mt-12 sm:mt-14">
      <div role="tablist" aria-label="Fahrzeugbereiche" onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
        {LEASING_AREAS.map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-t-${a.id}`}
            aria-controls={`${uid}-p-${a.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn("lr-tab min-h-12 rounded-full px-5 text-[15px] font-semibold", i === active && "is-on")}
          >
            {a.title}
          </button>
        ))}
      </div>

      {LEASING_AREAS.map((a, i) => (
        <div key={a.id} role="tabpanel" id={`${uid}-p-${a.id}`} aria-labelledby={`${uid}-t-${a.id}`} hidden={i !== active} className={cn("lr-panel mt-8 gap-8 lg:grid-cols-12 lg:gap-12", i === active && "grid")}>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-ink-3 lg:col-span-6 lg:aspect-auto lg:min-h-[26rem]">
            <Image src={a.image} alt={a.alt} fill sizes="(min-width:1024px) 48vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col lg:col-span-6">
            <h3 className="font-wide text-2xl font-semibold uppercase sm:text-3xl">{a.title}</h3>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <h4 className="font-semiwide text-lg font-semibold text-signal">Meist akzeptiert</h4>
                <ul className="mt-4 grid gap-3">
                  {a.ok.map((t) => (
                    <li key={t} className="flex gap-3 leading-snug text-white/80">
                      <Check className="mt-0.5 size-5 shrink-0 text-signal" strokeWidth={2.2} aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="lr-bad font-semiwide text-lg font-semibold">Meist ein Schaden</h4>
                <ul className="mt-4 grid gap-3">
                  {a.bad.map((t) => (
                    <li key={t} className="flex gap-3 leading-snug text-white/80">
                      <X className="lr-bad mt-0.5 size-5 shrink-0" strokeWidth={2.2} aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {a.help && (
              <Link href={a.help.href} className="group mt-8 inline-flex min-h-12 items-center gap-2 self-start font-semibold underline-offset-4 hover:underline lg:mt-auto lg:pt-8">
                Passende Leistung: {a.help.label}
                <ArrowUpRight className="size-4 text-signal transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
