"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { animate, useInView } from "motion/react";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „Stats Band“ (kuratlielia): Kennzahlen zählen beim ersten
   Sichtkontakt gestaffelt hoch, Breite ist reserviert (kein Layout-Springen), Screenreader
   bekommen nur den Endwert, Detail- und Kontextzeile wechseln sich nach dem Zählen von selbst ab (versetzt je Kennzahl);
   eine Lichtkante löscht die alte Zeile und rendert die neue (läuft ununterbrochen, auch bei Hover).
   WIRIDA: statt Mini-Charts ein „Render“-Auftritt – Ziffern steigen als Kontur aus der
   Unschärfe, eine Chrom-Füllung wischt nach, eine Haarlinie zeichnet sich darüber. */

export type BandStat = { value: number; label: string; prefix?: string; suffix?: string; decimals?: number; detail?: string; context?: string };

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const STAGGER = 0.14;
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const q = window.matchMedia(REDUCE);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
function useReduced() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(REDUCE).matches, () => false);
}

function CountUp({ stat, run, delay, duration, reduced, locale }: { stat: BandStat; run: boolean; delay: number; duration: number; reduced: boolean; locale: string }) {
  const live = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  const format = useMemo(() => {
    const d = stat.decimals ?? 0;
    const nf = new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
    return (v: number) => nf.format(v);
  }, [stat.decimals, locale]);
  const final = format(stat.value);

  useLayoutEffect(() => {
    if (reduced || done.current || !live.current) return;
    live.current.textContent = format(0);
  }, [format, reduced]);

  useEffect(() => {
    const node = live.current;
    if (!node) return;
    if (reduced) {
      node.textContent = final;
      done.current = true;
      return;
    }
    if (!run || done.current) return;
    const c = animate(0, stat.value, {
      duration,
      delay,
      ease: EASE,
      onUpdate: (v) => (node.textContent = format(v)),
      onComplete: () => {
        node.textContent = final;
        done.current = true;
      },
    });
    return () => c.stop();
  }, [run, reduced, stat.value, delay, duration, format, final]);

  return (
    <>
      <span className="sr-only">
        {stat.prefix}
        {final}
        {stat.suffix}
      </span>
      <span aria-hidden className="inline-flex items-baseline">
        {stat.prefix && <span className="sb-unit">{stat.prefix}</span>}
        <span className="relative inline-grid">
          {/* Endwert reserviert die Breite */}
          <span className="invisible col-start-1 row-start-1">{final}</span>
          <span ref={live} className="col-start-1 row-start-1 text-right">
            {final}
          </span>
        </span>
        {stat.suffix && <span className="sb-unit">{stat.suffix}</span>}
      </span>
    </>
  );
}

export function StatsBand({
  stats,
  duration = 1.6,
  startDelay = 0,
  locale = "de-DE",
  label = "Kennzahlen",
  className,
  showLabel = false,
}: {
  stats: BandStat[];
  duration?: number;
  /** Sekunden bis zum ersten Zählen – z. B. damit der Hero-Titel zuerst rendert. */
  startDelay?: number;
  locale?: string;
  label?: string;
  className?: string;
  /** Bezeichnung sichtbar über der Detailzeile */
  showLabel?: boolean;
}) {
  const id = useId();
  const list = useRef<HTMLDListElement>(null);
  const inView = useInView(list, { once: true, amount: 0.4 });
  const reduced = useReduced();
  const on = inView || reduced;

  return (
    <dl
      ref={list}
      aria-label={label}
      data-in-view={on ? "" : undefined}
      className={cn("sb grid", stats.length === 4 && "sb-4", className)}
      style={{ "--sb-n": stats.length, "--sb-start": `${startDelay * 1000}ms`, "--sb-dur": `${duration * 1000}ms` } as CSSProperties}
    >
      {stats.map((st, i) => {
        const delay = startDelay + i * STAGGER;
        return (
          <div
            key={`${id}-${st.label}`}
            tabIndex={st.context ? 0 : undefined}
            className="sb-stat group relative pt-6 pr-3 outline-none focus-visible:bg-white/[0.04] sm:pr-6"
            style={{ "--i": i } as CSSProperties}
          >
            <span aria-hidden className="sb-rule" />
            <dt className="sr-only">{st.label}</dt>
            <dd className="sb-figure relative font-wide text-3xl leading-none font-semibold tabular-nums sm:text-5xl">
              {/* Kontur-Lage */}
              <span className="sb-wire block">
                <CountUp stat={st} run={on} delay={delay} duration={duration} reduced={reduced} locale={locale} />
              </span>
              {/* Chrom-Lage, wird per Clip „gerendert“ */}
              <span aria-hidden className="sb-fill absolute inset-0 block">
                <span className="text-chrome block">
                  <CountUp stat={st} run={on} delay={delay} duration={duration} reduced={reduced} locale={locale} />
                </span>
              </span>
            </dd>
            {showLabel && <dd aria-hidden className="mt-4 font-semiwide text-[15px] leading-snug font-semibold text-balance hyphens-auto text-paper sm:text-xl">{st.label}</dd>}
            <dd className={cn("sb-caption relative mt-2 grid w-fit text-[10px] tracking-[0.12em] uppercase hyphens-auto sm:text-xs sm:tracking-[0.22em]", st.context && "sb-cap-cycle")}>
              <span className={cn("sb-cap-a col-start-1 row-start-1 text-white/55", st.context && "sb-cycle")}>{st.detail ?? st.label}</span>
              {st.context && <span className="sb-cap-b sb-cycle col-start-1 row-start-1 text-white/85">{st.context}</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
