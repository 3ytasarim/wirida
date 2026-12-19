"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Paket-Karten (adaptiert: 21st.dev „Pricing Plan Tilt“): Karten neigen sich in 3D mit dem Zeiger,
 * ein Glanzlicht folgt ihm, die mittlere Karte trägt ein umlaufendes Türkis-Licht.
 * Auftritt im Render-Stil: Karten fahren nacheinander hoch, der Paketname steht zuerst als
 * Kontur und wird von einer Lichtkante in Chrom gefüllt. Inhalte und Preise folgen später.
 * Ohne JS / bei reduced motion: Karten sofort sichtbar, keine Neigung.
 */
export type Pkg = { id: string; name: string; level: number; href: string; featured?: boolean };

function Card({ p, i }: { p: Pkg; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLLIElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
    el.dataset.hover = "";
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    delete el.dataset.hover;
  };
  return (
    <li className="pk-item" style={{ "--i": i } as CSSProperties} onPointerMove={move} onPointerLeave={leave}>
      <div ref={ref} className={cn("pk-card", p.featured && "is-featured")}>
        {p.featured && (
          <span aria-hidden className="pk-run">
            <span className="pk-run-beam" />
            <span className="pk-run-mask" />
          </span>
        )}
        <span aria-hidden className="pk-glare" />
        <div className="pk-body">
          <div className="pk-top">
            <span className="pk-no">{String(i + 1).padStart(2, "0")}</span>
            <span aria-hidden className="pk-level">
              {[0, 1, 2].map((k) => <i key={k} data-on={k < p.level || undefined} />)}
            </span>
          </div>
          <h3 className="pk-name">
            <span className="pk-wire">{p.name}</span>
            <span aria-hidden className="pk-fill">{p.name}</span>
            <i aria-hidden className="pk-scan" />
          </h3>
          <div className="pk-space" />
          <Link href={p.href} className={cn("pk-btn", p.featured && "is-featured")} data-cta={`paket-${p.id}`}>
            Paket anfragen <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </li>
  );
}

export function PackageTilt({ packages, className }: { packages: Pkg[]; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={ref} className={cn("pk", inView && "is-in", className)}>
      {packages.map((p, i) => <Card key={p.id} p={p} i={i} />)}
    </ul>
  );
}
