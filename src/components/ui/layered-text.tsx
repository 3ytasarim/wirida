"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { cn } from "@/lib/cn";

/**
 * 21st.dev „Layered Text“ (xubohuah) – 1:1 nachgebaut: ein isometrisch gefaltetes
 * Typo-Band. Die Zeilen sind abwechselnd als Deckfläche (skew 60°/-30°, scaleY ⅔) und
 * Seitenfläche (skew 0°/-30°, scaleY 4⁄3) verzerrt und seitlich versetzt. Jede Zeile
 * trägt zwei Wörter übereinander; alle 3 s (und beim Überfahren) rollen alle Zeilen gestaffelt um eine
 * Zeilenhöhe nach oben – jedes Wort rückt eine Fläche weiter. Verlassen spielt rückwärts.
 * WIRIDA-Zusätze: Chrom-Schattierung je Fläche, Tippen/Tastatur schaltet um (Touch),
 * responsive Größen greifen wirklich (im Original wirkungslos), reduced-motion respektiert.
 */
export function LayeredText({ words, className }: { words: string[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const NB = " ";
  const lines = [NB, ...words].map((top, i) => ({ top, bottom: words[i] ?? NB }));
  const center = Math.floor(lines.length / 2);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    tl.current = gsap.timeline({ paused: true }).to(el.querySelectorAll("[data-face]"), {
      yPercent: -100,
      duration: reduce ? 0 : 0.8,
      ease: "power2.out",
      stagger: reduce ? 0 : 0.08,
    });
    // Automatisch alle 3 s umschalten – nur sichtbar, nicht während Hover, nicht bei reduced-motion
    let hover = false;
    let visible = false;
    const flip = () => {
      const t = tl.current;
      if (!t || hover || !visible || document.hidden) return;
      if (t.reversed() || t.progress() === 0) t.play();
      else t.reverse();
    };
    const timer = reduce ? 0 : window.setInterval(flip, 3000);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    const play = () => {
      hover = true;
      tl.current?.play();
    };
    const back = () => {
      hover = false;
      tl.current?.reverse();
    };
    el.addEventListener("mouseenter", play);
    el.addEventListener("mouseleave", back);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      el.removeEventListener("mouseenter", play);
      el.removeEventListener("mouseleave", back);
      tl.current?.kill();
    };
  }, [words.length]);

  const toggle = () => {
    const t = tl.current;
    if (!t) return;
    if (t.reversed() || t.progress() === 0) t.play();
    else t.reverse();
  };

  return (
    <div
      ref={root}
      role="button"
      tabIndex={0}
      aria-label={words.join(" ")}
      onClick={(e) => {
        // Maus nutzt Hover; Klick/Tippen schaltet nur bei Touch bzw. ohne Hover um
        if (!matchMedia("(hover: hover)").matches) toggle();
        e.preventDefault();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        toggle();
      }}
      className={cn(
        "lt mx-auto cursor-pointer py-16 font-sans font-black tracking-[-0.03em] uppercase antialiased select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white/60 md:py-24",
        className,
      )}
    >
      <ul aria-hidden className="m-0 flex list-none flex-col items-center p-0">
        {lines.map((line, i) => {
          const top = i % 2 === 0;
          return (
            <li
              key={i}
              className={cn("lt-row relative overflow-hidden", top ? "lt-top" : "lt-side")}
              style={{ "--k": i - center } as CSSProperties}
            >
              {[line.top, line.bottom].map((w, j) => (
                <p key={j} data-face className={cn("m-0 px-[0.2em] align-top whitespace-nowrap", top ? "text-[var(--lt-top)]" : "text-chrome")}>
                  {w}
                </p>
              ))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
