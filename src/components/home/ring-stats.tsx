"use client";

/* Kennzahlen als Ring-Karten (Aufbau wie „OrbitRingStats“ bei bleibsichtbar): ohne Rahmen,
   weißer Ring läuft beim Einblenden ein, die Zahl zählt mit, ein Punkt in Akzentfarbe umkreist den Ring.
   Unter dem Zeiger läuft beides erneut. Reduzierte Bewegung: sofort Endstand, Punkt steht.
   Der Füllgrad der Ringe ist Gestaltung, keine Messreihe. */

import { useEffect, useRef, type CSSProperties } from "react";

type Stat = { value: number; suffix?: string; label: string; share: number };

const R = 50;
const RUN_MS = 1700;

/** Deutsche Tausenderpunkte: 20000 → 20.000 */
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function Ring({ stat, index }: { stat: Stat; index: number }) {
  const card = useRef<HTMLLIElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const delay = index * 140;

  useEffect(() => {
    const el = card.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let timer = 0;
    let running = false;

    const paint = (p: number) => {
      if (arc.current) {
        arc.current.style.strokeDasharray = `${stat.share * p} 1`;
        arc.current.style.opacity = p === 0 ? "0" : "1";
      }
      if (num.current) num.current.textContent = fmt(Math.round(stat.value * p));
    };
    const run = () => {
      if (running) return;
      running = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(Math.max((now - start) / RUN_MS, 0), 1);
        paint(easeOut(t));
        if (t < 1) frame = requestAnimationFrame(tick);
        else running = false;
      };
      frame = requestAnimationFrame(tick);
    };

    paint(0);
    let seen = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        seen = true;
        timer = window.setTimeout(run, delay);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const enter = () => seen && run();
    el.addEventListener("pointerenter", enter);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", enter);
      paint(1);
    };
  }, [stat.share, stat.value, delay]);

  const text = fmt(stat.value) + (stat.suffix ?? "");
  return (
    <li ref={card} className="rs-card flex flex-col items-center gap-5 px-1 py-4 text-center sm:gap-6 sm:px-2">
      <div className="relative size-28 sm:size-36">
        <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 size-full overflow-visible">
          <circle cx="60" cy="60" r="58" className="rs-path" />
          <circle cx="60" cy="60" r={R} className="rs-base" />
          <circle ref={arc} cx="60" cy="60" r={R} pathLength={1} className="rs-arc" style={{ strokeDasharray: `${stat.share} 1` }} transform="rotate(-90 60 60)" />
          <g className="rs-orbit" style={{ "--rs-t": `${9 + index * 1.5}s`, "--rs-d": `${-1.5 - index * 2.6}s` } as CSSProperties}>
            <circle cx="60" cy="2" r="3.8" className="rs-dot" />
          </g>
        </svg>
        <span className={`absolute inset-0 grid place-items-center font-wide leading-none font-semibold tabular-nums ${text.length > 4 ? "text-[1.02rem] sm:text-[1.3rem]" : "text-[1.7rem] sm:text-[2.1rem]"}`}>
          <span>
            <span ref={num}>{fmt(stat.value)}</span>
            {stat.suffix}
          </span>
        </span>
      </div>
      <span className="text-sm text-balance text-[var(--fg-hi)] sm:text-[15px]">{stat.label}</span>
    </li>
  );
}

export function RingStats({ stats }: { stats: Stat[] }) {
  return (
    <ul aria-label="WIRIDA in Zahlen" className={`grid grid-cols-2 gap-3 max-sm:pr-7 sm:gap-5 ${stats.length === 3 ? "sm:grid-cols-3" : "lg:grid-cols-4"}`}>
      {stats.map((s, i) => (
        <Ring key={s.label} stat={s} index={i} />
      ))}
    </ul>
  );
}
