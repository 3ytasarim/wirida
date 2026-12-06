"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { cn } from "@/lib/cn";

export const THEME_KEY = "wirida-theme";
type Theme = "dark" | "light";

/** Läuft vor dem ersten Paint im <head>: gespeicherte Wahl, sonst Dunkel (Markenauftritt). */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}})()`;

const THEME_COLOR: Record<Theme, string> = { dark: "#0c0d0f", light: "#f4f5f7" };

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function apply(next: Theme) {
  const html = document.documentElement;
  html.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[next]);
}

/**
 * Hell/Dunkel-Schalter: Sonne und Mond tauschen per Drehung; der Seitenwechsel
 * breitet sich – wo der Browser View Transitions kann – als Kreis vom Schalter aus.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const next: Theme = theme === "light" ? "dark" : "light";

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const html = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (reduce || !doc.startViewTransition) {
      html.classList.add("theme-switching");
      apply(next);
      window.setTimeout(() => html.classList.remove("theme-switching"), 480);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    doc.startViewTransition(() => apply(next)).ready.then(() => {
      html.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={next === "light" ? "Helles Design aktivieren" : "Dunkles Design aktivieren"}
      title={next === "light" ? "Hell" : "Dunkel"}
      className={cn("theme-toggle group relative grid size-12 place-items-center rounded-full text-paper transition-colors hover:bg-white/[0.06]", className)}
      data-cta="theme-toggle"
    >
      <span aria-hidden className="relative grid size-[38px] place-items-center rounded-full border border-white/15 transition-colors group-hover:border-white/35">
        {/* Sonne */}
        <svg viewBox="0 0 24 24" className="tt-sun absolute size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </svg>
        {/* Mond */}
        <svg viewBox="0 0 24 24" className="tt-moon absolute size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2Z" />
        </svg>
      </span>
    </button>
  );
}
