"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHKLMNPRSTUVWXZ0123456789/#+";

/**
 * Label „dekodiert“ sich beim Einscrollen: Zeichen laufen kurz durch Glyphen und rasten von
 * links nach rechts ein. SSR/no-js/reduced-motion: fertiger Text. Screenreader lesen nur den Klartext.
 */
export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const chars = Array.from(text);
      const tick = (now: number) => {
        const t = now - start;
        let done = true;
        el.textContent = chars
          .map((c, i) => {
            if (c === " " || t > 260 + i * 42) return c;
            done = false;
            return t < i * 18 ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          })
          .join("");
        if (!done) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden className="et-scr">
        {text}
      </span>
    </span>
  );
}
