"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Info, X } from "lucide-react";

/**
 * „i“-Hinweis neben den Schlüsselnummern: zeigt schematisch, wo HSN (Feld 2.1)
 * und TSN (Feld 2.2) in der Zulassungsbescheinigung Teil I stehen.
 * Öffnet bei Hover (Maus) und per Tippen/Klick; Esc oder Klick außerhalb schließt.
 */
export function KbaHint() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <span ref={root} className="kh relative inline-flex" data-open={open || undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label="Wo finde ich HSN und TSN?"
        onClick={() => setOpen((v) => !v)}
        className="kh-btn grid size-7 place-items-center rounded-full"
      >
        <Info className="size-4" aria-hidden />
      </button>
      <span id={id} role="dialog" aria-label="HSN und TSN im Fahrzeugschein" className="kh-pop">
        <span className="flex items-start justify-between gap-4">
          <span>
            <span className="block text-[11px] font-semibold tracking-[0.22em] text-signal uppercase">Fahrzeugschein</span>
            <span className="mt-1 block font-semiwide text-base font-semibold text-paper">Wo stehen HSN und TSN?</span>
          </span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Hinweis schließen" className="kh-x grid size-7 shrink-0 place-items-center rounded-full">
            <X className="size-3.5" aria-hidden />
          </button>
        </span>
        <DocSketch />
        <span className="mt-4 grid gap-2 text-[13px] leading-snug text-white/70">
          <span>
            <b className="kh-tag">2.1</b> <b className="text-paper">HSN</b> – Herstellerschlüsselnummer, 4 Ziffern (z. B. 0005)
          </span>
          <span>
            <b className="kh-tag">2.2</b> <b className="text-paper">TSN</b> – Typschlüsselnummer, die ersten 3 Zeichen (z. B. ABC)
          </span>
        </span>
      </span>
    </span>
  );
}

/** Stilisierte Zulassungsbescheinigung Teil I mit hervorgehobenen Feldern 2.1 / 2.2. */
function DocSketch() {
  const rows = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg viewBox="0 0 320 196" className="kh-doc mt-4 block w-full" aria-hidden>
      <defs>
        <linearGradient id="kh-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d2024" />
          <stop offset="1" stopColor="#141619" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="318" height="194" rx="14" fill="url(#kh-paper)" stroke="rgb(255 255 255 / .1)" />
      {/* Kopfzeile */}
      <rect x="16" y="16" width="70" height="8" rx="4" fill="rgb(255 255 255 / .16)" />
      <rect x="16" y="30" width="44" height="6" rx="3" fill="rgb(255 255 255 / .09)" />
      {/* Feld 2.1 – HSN */}
      <g className="kh-f kh-f1">
        <rect x="104" y="14" width="58" height="26" rx="7" />
        <text x="133" y="32" textAnchor="middle">0005</text>
        <text className="kh-num" x="108" y="11">2.1</text>
      </g>
      {/* Feld 2.2 – TSN */}
      <g className="kh-f kh-f2">
        <rect x="172" y="14" width="78" height="26" rx="7" />
        <text x="211" y="32" textAnchor="middle">
          <tspan className="kh-strong">ABC</tspan>
          <tspan className="kh-dim">12345</tspan>
        </text>
        <text className="kh-num" x="176" y="11">2.2</text>
      </g>
      <rect x="262" y="18" width="42" height="18" rx="5" fill="rgb(255 255 255 / .06)" />
      {/* Datenzeilen */}
      {rows.map((r) => (
        <g key={r}>
          <rect x="16" y={58 + r * 18} width={r % 3 === 0 ? 120 : r % 3 === 1 ? 92 : 140} height="6" rx="3" fill="rgb(255 255 255 / .1)" />
          <rect x="176" y={58 + r * 18} width={r % 2 ? 96 : 128} height="6" rx="3" fill="rgb(255 255 255 / .07)" />
        </g>
      ))}
    </svg>
  );
}
