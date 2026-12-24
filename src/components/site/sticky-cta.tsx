"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Phone } from "lucide-react";
import { cn } from "@/lib/cn";

export type SideCta = { label: string; href: string; cta: string };

/**
 * Seitliche Sticky-Reiter (rechts, vertikal mittig) mit den CTAs der Seite – untereinander.
 * Der erste Reiter ist hell (Haupt-CTA), weitere dunkel; „tel:“-Ziele bekommen ein Telefon-Symbol.
 * Auftritt im Render-Stil: Reiter fahren nacheinander vom Rand ein, die Schrift steht zuerst als
 * Kontur, eine Lichtkante läuft wie ein Scheinwerfer darüber und füllt sie; danach in Abständen
 * ein kurzer Reflex. Am Seitenende (Footer sichtbar) ziehen sich die Reiter zurück.
 */
export function StickyCta({ items }: { items: SideCta[] }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let ready = false;
    let atEnd = false;
    let onScene = false;
    const narrow = matchMedia("(max-width: 1023px)");
    const sync = () => setShow(ready && !atEnd && !(onScene && narrow.matches));
    const t = window.setTimeout(() => { ready = true; sync(); }, 900);
    const end = document.querySelector("footer");
    const io = new IntersectionObserver(([e]) => { atEnd = e.isIntersecting; sync(); });
    if (end) io.observe(end);
    // Auf schmalen Geräten Platz machen, solange eine randlose Szene im Bild ist (Element mit data-cta-free)
    const scene = document.querySelector("[data-cta-free]");
    const so = new IntersectionObserver(([e]) => { onScene = e.isIntersecting; sync(); }, { threshold: 0.45 });
    if (scene) so.observe(scene);
    return () => { window.clearTimeout(t); io.disconnect(); so.disconnect(); };
  }, []);

  if (!items.length) return null;

  return (
    <div className={cn("side-cta fixed top-1/2 right-0 z-40", show && "is-on")} inert={!show}>
      {items.map((it, i) => {
        const tel = it.href.startsWith("tel:");
        const Icon = tel ? Phone : ArrowUpRight;
        return (
          <Link
            key={it.href + i}
            href={it.href}
            data-cta={it.cta}
            className={cn("side-cta-btn group", i > 0 && "is-alt", tel && "is-tel")}
            style={{ "--i": i } as CSSProperties}
            aria-label={it.label}
          >
            <span aria-hidden className="side-cta-edge" />
            <Icon className="side-cta-ico" aria-hidden />
            <span className="side-cta-txt">
              <span className="side-cta-wire">{it.label}</span>
              <span aria-hidden className="side-cta-fill">{it.label}</span>
            </span>
            {i === 0 && <span aria-hidden className="side-cta-dot" />}
            <span aria-hidden className="side-cta-scan" />
          </Link>
        );
      })}
    </div>
  );
}
