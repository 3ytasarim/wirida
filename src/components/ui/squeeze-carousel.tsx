"use client";

import Link from "next/link";
import { type CSSProperties, type KeyboardEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Media } from "./media";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „Squeeze Carousel“ (yura): ein breites Panel, die übrigen
   als schmale Lamellen. Der Streifen schiebt sich, statt sich zu drehen; Text und
   Button darunter blenden über. WIRIDA: Media-Platzhalter, eckig, Chrom-Akzent. */

export type SqueezeSlide = { id: string; title: string; description?: string; image?: string; imageAlt?: string; action?: string; href?: string; overlay?: string };

const SHARES = [-0.06, 0.61, 0.3, 0.15];
const STRETCHED = [0, 0.71, 0.4, 0.25];
const SQUEEZED = [-0.12, 0.59, 0.28, 0.13];
type Card = { key: number; slide: number };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setR(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);
  return r;
}

export function SqueezeCarousel({
  slides,
  label,
  height = "clamp(130px, 34cqi, 420px)",
  slat = "10px",
  duration = 1000,
  className,
}: {
  slides: SqueezeSlide[];
  label: string;
  height?: string;
  slat?: string;
  duration?: number;
  className?: string;
}) {
  const count = slides.length;
  const wrap = useCallback((i: number) => ((i % count) + count) % count, [count]);
  const slats = clamp(count - 4, 1, 3);
  const visible = 4 + slats;
  const reduced = useReducedMotion();
  const ms = reduced ? 0 : duration;
  const ids = useId();
  const seed = useRef(visible);

  const [cards, setCards] = useState<Card[]>(() => Array.from({ length: visible }, (_, p) => ({ key: p, slide: p % count })));
  const [column, setColumn] = useState(0);
  const columnRef = useRef(0);
  const forward = useRef(true);
  const [slid, setSlid] = useState(0);
  const [still, setStill] = useState(false);
  const [hover, setHover] = useState(-1);
  const timers = useRef<number[]>([]);
  const open = cards[-column]?.slide ?? 0;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const settle = useCallback(() => {
    setCards((s) => (forward.current ? s.slice(-visible) : s.slice(0, visible)));
    columnRef.current = 0;
    setColumn(0);
    setSlid(0);
    setStill(true);
  }, [visible]);

  useLayoutEffect(() => {
    if (!still) return;
    const id = requestAnimationFrame(() => setStill(false));
    return () => cancelAnimationFrame(id);
  }, [still]);

  const step = useCallback(
    (by: number) => {
      if (count < 2 || by === 0) return;
      timers.current.forEach(clearTimeout);
      timers.current = [];
      forward.current = by > 0;
      if (by > 0) {
        setCards((s) => [...s, ...Array.from({ length: by }, (_, k) => ({ key: seed.current++, slide: wrap(s[s.length - 1].slide + 1 + k) }))]);
        columnRef.current -= by;
        setColumn(columnRef.current);
        setSlid((v) => v - by);
      } else {
        setCards((s) => [...Array.from({ length: -by }, (_, k) => ({ key: seed.current++, slide: wrap(s[0].slide - (-by - k)) })), ...s]);
        setSlid((v) => v + by);
        setStill(true);
        timers.current.push(window.setTimeout(() => setSlid(0), 0));
      }
      timers.current.push(window.setTimeout(settle, ms + 20));
    },
    [count, ms, settle, wrap],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number | undefined>)[e.key];
    if (by === undefined) return;
    e.preventDefault();
    step(by);
  };

  if (!count) return null;

  const useShares = !(hover >= 0 && hover <= 3 && !reduced);
  const shareOf = (col: number) => (useShares ? SHARES[col] : hover === col ? STRETCHED[col] : SQUEEZED[col]);
  const widthOf = (col: number) => {
    if (col < 0 || col > 3) return slat;
    if (col === 0) return `calc(var(--sq-hero) + var(--sq-room) * ${shareOf(0)})`;
    return `calc(var(--sq-room) * ${shareOf(col)})`;
  };

  const vars = {
    containerType: "inline-size",
    "--sq-h": height,
    "--sq-gap": "12px",
    "--sq-slat-gap": "8px",
    "--sq-ms": `${ms}ms`,
    "--sq-ease": "cubic-bezier(0.16, 1, 0.3, 1)",
    "--sq-hero": "calc(var(--sq-h) * 16 / 9)",
    "--sq-room": `calc(100cqi - var(--sq-hero) - ${slats} * var(--sq-slat-gap) - 3 * var(--sq-gap) - ${slats} * ${slat})`,
  } as CSSProperties;

  return (
    <div className={cn("flex w-full flex-col", className)} style={vars} onMouseLeave={() => setHover(-1)}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-xs font-semibold tracking-[0.25em] text-white/50 tabular-nums">
          {String(open + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </p>
        <div className="flex gap-2">
          <button type="button" aria-label="Zurück" onClick={() => step(-1)} className="grid size-12 place-items-center border border-white/20 transition hover:bg-white hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button type="button" aria-label="Weiter" onClick={() => step(1)} className="grid size-12 place-items-center border border-white/20 transition hover:bg-white hover:text-ink">
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="w-full overflow-hidden" style={{ height: "var(--sq-h)" }}>
        <div
          role="tablist"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="flex h-full w-max"
          style={{ transform: `translateX(calc(${slid} * (${slat} + var(--sq-gap))))`, transition: still ? "none" : "transform var(--sq-ms) var(--sq-ease)" }}
        >
          {cards.map((card, place) => {
            const col = place + column;
            const s = slides[card.slide];
            const front = col === 0;
            return (
              <button
                key={card.key}
                type="button"
                role="tab"
                aria-selected={front}
                aria-controls={`${ids}-panel`}
                aria-label={s.title}
                tabIndex={front ? 0 : -1}
                onMouseMove={() => setHover(col)}
                onClick={() => col > 0 && step(col)}
                className="relative isolate h-full shrink-0 cursor-pointer overflow-hidden bg-ink-3 p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{
                  width: widthOf(col),
                  marginLeft: place === 0 ? 0 : col < 4 ? "var(--sq-gap)" : "var(--sq-slat-gap)",
                  transitionProperty: "width, margin-left",
                  transitionDuration: still ? "0s" : "var(--sq-ms)",
                  transitionTimingFunction: "var(--sq-ease)",
                }}
              >
                {/* Bild in fester 16:9-Fläche, damit es beim Schmalerwerden nur beschnitten, nie skaliert wird */}
                <span className="absolute inset-y-0 left-1/2 block -translate-x-1/2" style={{ width: "var(--sq-hero)", minWidth: "100%" }}>
                  <Media src={s.image ?? ""} alt={s.imageAlt ?? ""} sizes="(min-width:1024px) 60vw, 100vw" className={cn("transition-[filter] duration-700", front ? "grayscale-0" : "brightness-75 grayscale")} />
                </span>
                {s.overlay && (
                  <span
                    aria-hidden
                    data-theme="dark"
                    className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-black/75 to-transparent p-5 pt-20 font-wide text-sm font-semibold tracking-[0.2em] whitespace-nowrap text-white uppercase @lg:p-7"
                    style={{ opacity: front ? 1 : 0, transition: "opacity var(--sq-ms) var(--sq-ease)" }}
                  >
                    {s.overlay}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div id={`${ids}-panel`} role="tabpanel" aria-live="polite" className="mt-8 grid">
        {slides.map((s, i) => {
          const shown = i === open;
          return (
            <div
              key={s.id}
              aria-hidden={!shown}
              className="col-start-1 row-start-1 flex flex-col gap-6 @xl:flex-row @xl:items-start @xl:justify-between @xl:gap-12"
              style={{ opacity: shown ? 1 : 0, visibility: shown ? "visible" : "hidden", transition: "opacity var(--sq-ms) var(--sq-ease), visibility var(--sq-ms)" }}
            >
              <p className="max-w-3xl text-lg leading-relaxed text-balance">
                <span className="font-semibold text-white">{s.title}.</span> {s.description && <span className="text-white/55">{s.description}</span>}
              </p>
              {s.action && s.href && (
                <Link
                  href={s.href}
                  tabIndex={shown ? 0 : -1}
                  className="group inline-flex min-h-12 shrink-0 items-center gap-2 self-start border border-white/25 px-5 text-[12px] font-semibold tracking-[0.14em] uppercase transition hover:bg-white hover:text-ink"
                >
                  {s.action}
                  <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden />
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
