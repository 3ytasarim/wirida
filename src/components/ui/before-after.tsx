"use client";

import { useEffect, useRef, useState } from "react";
import { Media } from "./media";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „Compare Reveal“ (Motiq, MIT): Feder-Regler, einmalige
   Demo-Bewegung beim ersten Sichtbarwerden, Tastatur (Pfeile, Shift, Pos1/Ende),
   Doppelklick zentriert. Ohne Zusatzbibliotheken; ruht, wenn nicht sichtbar. */

const K = 140; // Federsteifigkeit
const C = 18; // Dämpfung
const SWEEP = 2.6; // Sekunden: 50 → 92 → 8 → 50
const clamp = (v: number) => Math.min(100, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function sweepAt(u: number) {
  if (u < 0.38) return lerp(50, 92, ease(u / 0.38));
  if (u < 0.78) return lerp(92, 8, ease((u - 0.38) / 0.4));
  return lerp(8, 50, ease((u - 0.78) / 0.22));
}

/** `fill`: füllt den positionierten Elternrahmen (Hintergrund-Einsatz), sonst 4:3-Karte. */
export function BeforeAfter({ before, after, title, className, fill }: { before: string; after: string; title: string; className?: string; fill?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const sim = useRef({ x: 50, v: 0, target: 50, drag: false, intro: false, introDone: false, t0: 0 });
  const kickRef = useRef<() => void>(() => {});
  const [shown, setShown] = useState(50);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const s = sim.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let running = false;

    const paint = () => {
      const x = clamp(s.x);
      if (top.current) top.current.style.clipPath = `inset(0 ${(100 - x).toFixed(2)}% 0 0)`;
      if (line.current) line.current.style.left = `${x.toFixed(2)}%`;
      handle.current?.setAttribute("aria-valuenow", String(Math.round(x)));
      handle.current?.setAttribute("aria-valuetext", `${Math.round(x)} % Vorher`);
    };
    const frame = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - (last || ts)) / 1000));
      last = ts;
      if (s.intro) {
        const u = (ts / 1000 - s.t0) / SWEEP;
        if (u >= 1) {
          s.intro = false;
          s.introDone = true;
          s.target = 50;
        } else s.target = sweepAt(u);
      }
      if (reduced) s.x = s.target;
      else {
        s.v += ((s.target - s.x) * K - s.v * C) * dt;
        s.x = clamp(s.x + s.v * dt);
      }
      paint();
      // Schleife beenden, sobald der Regler zur Ruhe gekommen ist.
      if (!s.intro && !s.drag && Math.abs(s.target - s.x) < 0.05 && Math.abs(s.v) < 0.05) {
        s.x = s.target;
        paint();
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    kickRef.current = kick;

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !s.introDone && !reduced) {
          s.intro = true;
          s.t0 = performance.now() / 1000;
          kick();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const set = (v: number) => {
    const s = sim.current;
    s.intro = false;
    s.introDone = true;
    s.target = clamp(v);
    setShown(Math.round(s.target));
    kickRef.current();
  };
  const fromX = (clientX: number) => {
    const r = root.current!.getBoundingClientRect();
    set(((clientX - r.left) / Math.max(1, r.width)) * 100);
  };

  return (
    <figure data-theme="dark" className={cn(fill ? "absolute inset-0" : "relative w-full", className)}>
      <div
        ref={root}
        role="group"
        aria-label={`Vorher-Nachher-Vergleich: ${title}`}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          sim.current.drag = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromX(e.clientX);
        }}
        onPointerMove={(e) => sim.current.drag && fromX(e.clientX)}
        onPointerUp={() => (sim.current.drag = false)}
        onPointerCancel={() => (sim.current.drag = false)}
        onDoubleClick={() => set(50)}
        className={cn("relative w-full cursor-ew-resize touch-pan-y overflow-hidden select-none", fill ? "h-full bg-ink" : "aspect-[4/3] bg-ink-3")}
      >
        <Media src={after} alt={`${title} – nachher`} sizes="(min-width:1024px) 50vw, 100vw" label={after ? undefined : "Nachher"} />
        <div ref={top} className="absolute inset-0 will-change-[clip-path]" style={{ clipPath: "inset(0 50% 0 0)" }}>
          <Media src={before} alt={`${title} – vorher`} sizes="(min-width:1024px) 50vw, 100vw" label={before ? undefined : "Vorher"} className={before ? "" : "brightness-75"} />
        </div>

        {!fill && (
          <>
            <span aria-hidden className="pointer-events-none absolute top-4 left-4 z-[25] bg-black/45 px-2.5 py-1 text-[10px] font-semibold tracking-[0.25em] text-white uppercase backdrop-blur">
              Vorher
            </span>
            <span aria-hidden className="pointer-events-none absolute top-4 right-4 z-[25] bg-white/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.25em] text-ink uppercase">
              Nachher
            </span>
          </>
        )}

        <div ref={line} className="pointer-events-none absolute inset-y-0 z-30 -ml-px w-0.5 bg-white shadow-[0_0_18px_rgb(255_255_255/0.6)]" style={{ left: "50%" }}>
          {fill && (
            <>
              {/* Etiketten wandern mit der Trennlinie */}
              <span aria-hidden className="absolute top-1/2 right-full mt-12 mr-3 bg-black/55 px-2.5 py-1 text-[10px] font-semibold tracking-[0.25em] whitespace-nowrap text-white uppercase backdrop-blur">
                Vorher
              </span>
              <span aria-hidden className="absolute top-1/2 left-full mt-12 ml-3 bg-white/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.25em] whitespace-nowrap text-ink uppercase">
                Nachher
              </span>
            </>
          )}
          <button
            ref={handle}
            type="button"
            role="slider"
            aria-label={`Trennlinie verschieben: ${title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shown}
            aria-valuetext={`${shown} % Vorher`}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 10 : 2;
              const b = sim.current.target;
              const next = { ArrowRight: b + step, ArrowUp: b + step, ArrowLeft: b - step, ArrowDown: b - step, Home: 0, End: 100 }[e.key];
              if (next === undefined) return;
              e.preventDefault();
              set(next);
            }}
            className="pointer-events-auto absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border border-white/60 bg-black/45 text-white shadow-[0_0_0_6px_rgb(255_255_255/0.08)] backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
              <path d="M6 1 L1 7 L6 13M12 1 L17 7 L12 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      <figcaption className="sr-only">{title}</figcaption>
    </figure>
  );
}
