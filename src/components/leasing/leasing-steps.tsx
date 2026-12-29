"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LEASING_STEPS } from "@/content/leasing";
import { cn } from "@/lib/cn";

const HOLD = 5200;

/**
 * Ablauf der Rückgabe: große Bühne im Render-Stil der Leistungskacheln, darunter die fünf Schritte.
 * Eine Teal-Kante zieht das nächste Bild auf, danach erscheinen die Statuszeilen. Läuft nur im
 * sichtbaren Bereich weiter; bei reduced motion wechselt das Bild nur auf Klick.
 */
export function LeasingSteps() {
  const root = useRef<HTMLDivElement>(null);
  const [{ active, prev }, setStep] = useState({ active: 0, prev: -1 });
  const [running, setRunning] = useState(false);
  const [near, setNear] = useState(false); // alle Bilder laden, sobald die Bühne in die Nähe kommt
  const go = (i: number) => setStep((s) => (s.active === i ? s : { active: i, prev: s.active }));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setStep((s) => ({ active: (s.active + 1) % LEASING_STEPS.length, prev: s.active })), HOLD);
    return () => clearTimeout(t);
  }, [running, active]);

  return (
    <div ref={root} className="mt-12 sm:mt-14" style={{ "--hold": `${HOLD}ms` } as CSSProperties}>
      <div className="ls-stage reveal" aria-hidden>
        {LEASING_STEPS.map((x, i) => (
          <div key={x.title} className={cn("ls-shot", i === active && "is-on", i === prev && "is-prev")}>
            <Image src={x.image} alt="" fill loading={near ? "eager" : "lazy"} sizes="(min-width:1400px) 1344px, 100vw" className="object-cover" />
            <dl className="ls-hud">
              {x.hud.map(([k, v], r) => (
                <div key={k} style={{ "--r": r } as CSSProperties}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        <span key={active} className={cn("ls-scan", prev >= 0 && "is-run")} />
      </div>

      <ol className="ls-list reveal">
        {LEASING_STEPS.map((x, i) => (
          <li key={x.title} className={cn("ls-step", i === active && "is-on", i === active && running && "is-run", i < active && "is-done")}>
            <span aria-hidden className="ls-num font-wide font-semibold tabular-nums">
              {i + 1}
            </span>
            <h3 className="ls-title font-semiwide font-semibold">
              <button type="button" aria-current={i === active ? "step" : undefined} onClick={() => go(i)}>
                {x.title}
              </button>
            </h3>
            <p className="ls-text leading-relaxed">{x.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
