"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export type GalleryCard = { title: string; text: string };

/* Chrom-/Stahl-Töne statt Farbtöne: jede Karte bekommt eine eigene Lichtrichtung. */
const LIGHT = ["25% 15%", "75% 10%", "50% 0%", "15% 30%", "85% 25%", "40% 10%"];

/**
 * 3D-Kartenstreifen, der sich mit der Entfernung neigt und zurückweicht
 * (adaptiert von 21st.dev „Perspective Gallery“ – Caliper UI).
 * Zeiger, Klick, Pfeiltasten oder Buttons wählen die mittlere Karte.
 * Die Animationsschleife läuft nur, solange sich etwas bewegt.
 */
export function PerspectiveGallery({ items, label, className }: { items: GalleryCard[]; label: string; className?: string }) {
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const pos = useRef(active);
  const target = useRef(active);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const paint = () => {
      const w = Math.min(300, (stage.current?.clientWidth ?? 800) * 0.46);
      cards.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos.current;
        const a = Math.min(Math.abs(d), 3);
        el.style.transform = `translate3d(${d * w * 0.74}px,0,${-a * 110}px) rotateY(${Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.4) * 38}deg) scale(${1 - a * 0.04})`;
        el.style.opacity = String(1 - Math.min(a / 3.4, 0.85));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
    };
    const loop = () => {
      pos.current += (target.current - pos.current) * (reduce ? 1 : 0.1);
      if (Math.abs(target.current - pos.current) < 0.001) pos.current = target.current;
      paint();
      raf = pos.current === target.current ? 0 : requestAnimationFrame(loop);
    };
    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    paint();
    const ro = new ResizeObserver(paint);
    if (stage.current) ro.observe(stage.current);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [items.length]);

  const go = (n: number) => {
    const v = Math.max(0, Math.min(items.length - 1, n));
    setActive(v);
    target.current = v;
    kick.current();
  };

  return (
    <div
      role="region"
      aria-roledescription="Karussell"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(active + 1);
        else if (e.key === "ArrowLeft") go(active - 1);
        else return;
        e.preventDefault();
      }}
      className={cn("relative flex flex-col items-center overflow-x-clip outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white/60", className)}
    >
      <div
        ref={stage}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          const n = Math.round(((e.clientX - r.left) / r.width) * (items.length - 1));
          if (n !== target.current) go(n);
        }}
        className="relative h-[22rem] w-full max-w-6xl [perspective:1400px] [transform-style:preserve-3d] sm:h-[26rem]"
      >
        {items.map((it, i) => (
          <div
            key={it.title}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className="absolute top-0 left-1/2 -ml-[min(8.5rem,30vw)] h-full w-[min(17rem,60vw)] will-change-transform"
          >
            <button
              type="button"
              data-theme="dark"
              aria-label={`${it.title}: ${it.text}`}
              aria-current={i === active}
              onClick={() => go(i)}
              className="group relative block size-full overflow-hidden border border-white/15 text-left shadow-2xl shadow-black/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              style={{
                background: `radial-gradient(120% 80% at ${LIGHT[i % LIGHT.length]}, rgb(233 234 236 / 0.32), transparent 55%), radial-gradient(90% 70% at 80% 100%, rgb(120 124 132 / 0.35), transparent 60%), linear-gradient(160deg, #24262b, #0c0d0f 70%)`,
              }}
            >
              <span aria-hidden className="absolute inset-0 opacity-25 mix-blend-overlay [background-image:repeating-linear-gradient(115deg,transparent_0_16px,rgba(255,255,255,.35)_16px_17px)]" />
              <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
              <span className="absolute top-5 left-6 font-wide text-5xl leading-none font-semibold text-white/15">{String(i + 1).padStart(2, "0")}</span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-16">
                <span className="block font-wide text-2xl font-semibold uppercase">{it.title}</span>
                <span className="mt-2 block text-sm leading-relaxed text-white/70">{it.text}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center gap-4">
        <button type="button" aria-label="Vorheriger Wert" onClick={() => go(active - 1)} disabled={active === 0} className="grid size-12 place-items-center rounded-full border border-white/20 transition hover:bg-white/10 active:scale-90 disabled:opacity-30">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <p className="w-16 text-center text-sm text-white/60 tabular-nums" aria-live="polite">
          {active + 1} / {items.length}
        </p>
        <button type="button" aria-label="Nächster Wert" onClick={() => go(active + 1)} disabled={active === items.length - 1} className="grid size-12 place-items-center rounded-full border border-white/20 transition hover:bg-white/10 active:scale-90 disabled:opacity-30">
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
