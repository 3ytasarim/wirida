"use client";

/* Kennzahlen als Drehzahlmesser (Karten-Aufbau wie bei bleibsichtbar „Wer wir sind“):
   beim Einblenden „gibt die Karte Gas“ – die Nadel schnellt bis in den roten Bereich,
   fällt dann auf ihren Wert zurück und zittert leicht im Leerlauf; die Zahl zählt mit.
   Unter dem Zeiger wird erneut hochgedreht. Reduzierte Bewegung: sofort Endstand. */

import { useEffect, useRef } from "react";

type Stat = { value: number; suffix?: string; label: string; share: number };

const SWEEP = 270; // Skala von -135° bis +135°
const R = 46;
const TICKS = 11;
const REV_MS = 1900;

/** Deutsche Tausenderpunkte: 20000 → 20.000 */
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Nadelstellung (0…1) über die Zeit: Gas geben → kurz halten → zurück auf den Wert. */
function rev(t: number, share: number) {
  if (t < 0.38) return easeOut(t / 0.38) * 0.98;
  if (t < 0.5) return 0.98 + Math.sin(((t - 0.38) / 0.12) * Math.PI * 3) * 0.012;
  return 0.98 + (share - 0.98) * easeInOut(Math.min((t - 0.5) / 0.5, 1));
}

function Gauge({ stat, delay }: { stat: Stat; delay: number }) {
  const card = useRef<HTMLLIElement>(null);
  const needle = useRef<SVGGElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let timer = 0;

    const paint = (p: number, n: number) => {
      if (needle.current) needle.current.style.transform = `rotate(${-SWEEP / 2 + SWEEP * p}deg)`;
      if (arc.current) arc.current.style.strokeDasharray = `${(SWEEP / 360) * p} 1`;
      if (num.current) num.current.textContent = fmt(n);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (reduce) return paint(stat.share, stat.value);
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / REV_MS, 1);
        paint(rev(t, stat.share), Math.round(stat.value * easeOut(t)));
        if (t < 1) frame = requestAnimationFrame(tick);
        else el.classList.add("gs-idle");
      };
      el.classList.remove("gs-idle");
      frame = requestAnimationFrame(tick);
    };

    paint(0, 0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(run, delay);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    el.addEventListener("pointerenter", run);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", run);
    };
  }, [stat.share, stat.value, delay]);

  const ticks = Array.from({ length: TICKS }, (_, i) => {
    const a = ((-SWEEP / 2 + (SWEEP / (TICKS - 1)) * i - 90) * Math.PI) / 180;
    const red = i >= TICKS - 2;
    return <line key={i} x1={60 + Math.cos(a) * (R - 9)} y1={60 + Math.sin(a) * (R - 9)} x2={60 + Math.cos(a) * (R - 3)} y2={60 + Math.sin(a) * (R - 3)} className={red ? "gs-tick gs-red" : "gs-tick"} />;
  });

  return (
    <li ref={card} className="gs-card flex flex-col items-center gap-6 px-1 py-4 sm:px-2 text-center">
      <div className="relative size-32 sm:size-36">
        <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 size-full">
          {/* Skala (270°, unten offen) */}
          <circle cx="60" cy="60" r={R} pathLength={1} className="gs-base" style={{ strokeDasharray: `${SWEEP / 360} 1` }} transform="rotate(135 60 60)" />
          <circle cx="60" cy="60" r={R} pathLength={1} className="gs-redzone" style={{ strokeDasharray: `${(SWEEP / 360) * 0.14} 1`, strokeDashoffset: -(SWEEP / 360) * 0.86 }} transform="rotate(135 60 60)" />
          <circle ref={arc} cx="60" cy="60" r={R} pathLength={1} className="gs-arc" style={{ strokeDasharray: "0 1" }} transform="rotate(135 60 60)" />
          {ticks}
          {/* Nadel */}
          <g className="gs-needle-wrap">
            <g ref={needle} className="gs-needle">
              <line x1="60" y1="64" x2="60" y2="22" />
            </g>
          </g>
          <circle cx="60" cy="60" r="4.5" className="gs-hub" />
        </svg>
        <span className="absolute inset-x-0 -bottom-2 font-wide text-2xl leading-none font-semibold tabular-nums sm:text-[1.7rem]">
          <span ref={num}>{fmt(stat.value)}</span>
          {stat.suffix}
        </span>
      </div>
      <span className="text-sm text-[rgb(var(--fg)/0.6)]">{stat.label}</span>
    </li>
  );
}

export function GaugeStats({ stats }: { stats: Stat[] }) {
  return (
    <ul aria-label="WIRIDA in Zahlen" className={`grid grid-cols-2 gap-3 max-sm:pr-7 sm:gap-4 ${stats.length === 3 ? "sm:grid-cols-3" : "lg:grid-cols-4"}`}>
      {stats.map((s, i) => (
        <Gauge key={s.label} stat={s} delay={i * 160} />
      ))}
    </ul>
  );
}
