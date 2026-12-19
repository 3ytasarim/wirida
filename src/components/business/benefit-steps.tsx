"use client";

import { ClipboardList, Car, Smartphone, Wrench, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

export type BenefitIcon = "phone" | "clipboard" | "wrench" | "car";
export type Benefit = { title: string; text: string; icon: BenefitIcon };

const ICONS: Record<BenefitIcon, LucideIcon> = { phone: Smartphone, clipboard: ClipboardList, wrench: Wrench, car: Car };

const DWELL = 1800; // ms Halt an einer Station
const DRIVE = 1500; // ms Fahrt zur nächsten Station (muss zu .bs-car passen)

/**
 * Vorteile als Stationen auf heller, gebürsteter Fläche (Geschäftskunden):
 * Glas-Plaketten mit Linien-Symbol. Ein kleines Fahrzeug fährt auf der Verbindungslinie
 * von Station zu Station; die erreichte Plakette wächst kurz und leuchtet in Türkis.
 * Mobil senkrecht. Bei reduced motion keine Fahrt.
 */
export function BenefitSteps({ items }: { items: Benefit[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(-1);
  const [driving, setDriving] = useState(-1);
  const n = items.length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false, cur = 0, t = 0;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => { t = window.setTimeout(fn, ms); timers.push(t); };
    const stop = () => { timers.forEach(clearTimeout); timers.length = 0; };
    const at = (i: number) => {
      cur = i;
      setDriving(-1);
      setActive(i);
      later(() => {
        if (!visible) return;
        if (cur >= n - 1) { setActive(-1); later(() => at(0), 500); return; }
        setDriving(cur);
        later(() => at(cur + 1), DRIVE);
      }, DWELL);
    };
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) { stop(); later(() => at(cur), 600); }
      if (!visible) stop();
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, [n]);

  return (
    <ol ref={ref} className="bs reveal" style={{ "--n": n, "--drive": `${DRIVE}ms` } as CSSProperties}>
      {items.map((b, i) => {
        const Icon = ICONS[b.icon];
        return (
          <li key={b.title} className={cn("bs-step", active === i && "is-active", active > i && "is-done")} style={{ "--i": i } as CSSProperties}>
            {i < n - 1 && (
              <span aria-hidden className={cn("bs-seg", driving === i && "is-go", active > i && "is-done")}>
                <span className="bs-seg-fill" />
                <span className="bs-car">
                  <svg viewBox="0 0 44 18" width="44" height="18">
                    <path d="M3 13 L3 10 C3 8.5 4 7.8 5.5 7.5 L12 6.6 L17 3 C18 2.3 19.2 2 20.5 2 L28 2 C29.6 2 31 2.6 32 3.6 L35.5 6.8 L39 7.6 C40.4 7.9 41 8.8 41 10 L41 13 Z" fill="currentColor" />
                    <path d="M18 6.4 L21 3.6 L26 3.6 L26 6.4 Z M27.5 3.6 L30.5 3.6 L33 6.4 L27.5 6.4 Z" fill="#0c0d0f" opacity=".75" />
                    <circle cx="11" cy="13.5" r="3.4" fill="#0c0d0f" />
                    <circle cx="33" cy="13.5" r="3.4" fill="#0c0d0f" />
                    <circle cx="11" cy="13.5" r="1.3" fill="#c9ced3" />
                    <circle cx="33" cy="13.5" r="1.3" fill="#c9ced3" />
                    <path d="M40 9 L44 8 L44 11 Z" fill="#fffbe6" opacity=".9" />
                  </svg>
                </span>
              </span>
            )}
            <span aria-hidden className="bs-plate">
              <Icon className="bs-icon" strokeWidth={1.6} />
            </span>
            <span aria-hidden className="bs-num">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="bs-title">{b.title}</h3>
            <p className="bs-text">{b.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
