"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { STOCK_BUSINESS } from "@/content/stock";
import { cn } from "@/lib/cn";

/**
 * Zielgruppen als editoriale Index-Liste auf gebürstetem Metall.
 * Hover: die Zeile füllt sich von links mit Tiefschwarz, ein Bildfenster folgt
 * weich dem Zeiger und blendet zwischen den Motiven über. Touch/ohne Hover:
 * reine Liste mit Kurztext. Keine Endlos-Animation, nur Reaktion auf den Nutzer.
 */
export function BusinessList({ segments }: { segments: { title: string; text: string }[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (active < 0) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const loop = () => {
      const k = reduce ? 1 : 0.14;
      pos.current.x += (target.current.x - pos.current.x) * k;
      pos.current.y += (target.current.y - pos.current.y) * k;
      const tilt = Math.max(-6, Math.min(6, (target.current.x - pos.current.x) * 0.06));
      if (card.current) card.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(-50%, -50%) rotate(${tilt}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const onMove = (e: React.PointerEvent) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    target.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (active < 0) pos.current = { ...target.current };
  };

  return (
    <div ref={wrap} className="relative" onPointerMove={onMove} onPointerLeave={() => setActive(-1)}>
      <ol className="border-t border-ink/15">
        {segments.map((s, i) => (
          <li key={s.title} className="reveal border-b border-ink/15" style={{ ["--d" as string]: `${i * 70}ms` }}>
            <Link
              href="/business"
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(-1)}
              className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 overflow-hidden py-5 sm:grid-cols-[3rem_1fr_auto] sm:py-6"
            >
              <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
              <span className="relative pl-1 text-xs font-semibold tracking-[0.2em] text-ink/45 tabular-nums transition-colors duration-300 group-hover:text-white/50 group-focus-visible:text-white/50">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative min-w-0">
                <span lang="de" className="block font-wide text-lg leading-tight font-semibold uppercase hyphens-auto transition-[color,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-2 group-hover:text-white group-focus-visible:translate-x-2 group-focus-visible:text-white sm:text-xl">
                  {s.title}
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-ink/60 transition-colors duration-300 group-hover:text-white/65 group-focus-visible:text-white/65 [@media(hover:hover)]:hidden">{s.text}</span>
                <span className="mt-1.5 hidden max-h-0 overflow-hidden text-sm leading-relaxed text-white/65 opacity-0 transition-[max-height,opacity] duration-500 group-hover:max-h-16 group-hover:opacity-100 group-focus-visible:max-h-16 group-focus-visible:opacity-100 [@media(hover:hover)]:block">
                  {s.text}
                </span>
              </span>
              <span className="relative mr-2 grid size-10 place-items-center border border-ink/20 transition-[border-color,background-color,color] duration-300 group-hover:border-white/30 group-hover:text-white group-focus-visible:border-white/30 group-focus-visible:text-white">
                <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {/* Bildfenster, folgt dem Zeiger (nur Maus) */}
      <div
        ref={card}
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-0 left-0 z-10 hidden aspect-[4/3] w-[clamp(220px,22vw,320px)] overflow-hidden shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] transition-[opacity,scale] duration-300 lg:block",
          active >= 0 ? "scale-100 opacity-100" : "scale-90 opacity-0",
        )}
      >
        {STOCK_BUSINESS.slice(0, segments.length).map((img, i) => (
          <Image
            key={img.src}
            src={img.src}
            alt=""
            fill
            sizes="320px"
            className={cn("object-cover grayscale contrast-[1.1] transition-[opacity,scale] duration-500", i === active ? "scale-100 opacity-100" : "scale-110 opacity-0")}
          />
        ))}
        <span className="absolute inset-0 ring-1 ring-white/20 ring-inset" />
      </div>
    </div>
  );
}
