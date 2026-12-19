"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
 * Leistungsumfang als „Render-Deck“: links ein Monitor (sticky ab lg), der die aktive Position
 * als Chrom-Ziffer neu „rendert“ (Kontur → Lichtkante → Chrom), rechts die Positionen. Jede
 * Zeile wird beim Einscrollen von einer Lichtkante abgetastet; die Zeile in Lesehöhe ist aktiv.
 * Idee „aktive Zeile steuert Vorschau“ adaptiert von 21st.dev „Services 02“ / „Interactive List
 * Preview“ – hier ohne Bilder, in der Render-Sprache des Fahrzeug-Heros.
 * Ohne JS: alle Zeilen voll sichtbar, Monitor zeigt 01.
 */

type Item = { title: string; text?: string | null };

const pad = (n: number) => String(n).padStart(2, "0");

export function ScopeDeck({ items, head }: { items: Item[]; head: ReactNode }) {
  // -1 = noch keine Zeile in Lesehöhe (bzw. kein JS): keine Hervorhebung, Monitor zeigt 01
  const [hit, setHit] = useState(-1);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setHit(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-42% 0px -48% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const live = hit >= 0;
  const active = Math.max(hit, 0);
  const cur = items[active];
  const total = items.length;

  return (
    <div className="sd grid gap-12 lg:grid-cols-12 lg:gap-16" data-live={live || undefined}>
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
          {head}

          {/* Monitor */}
          <div className="sd-mon mt-12 hidden lg:block" aria-hidden>
            <div className="sd-mon-top">
              <span>Position</span>
              <span className="tabular-nums">
                <b>{pad(active + 1)}</b> / {pad(total)}
              </span>
            </div>
            <div className="sd-mon-stage">
              <span key={active} className="sd-mon-num font-wide font-semibold tabular-nums">
                <span className="sd-mon-wire">{pad(active + 1)}</span>
                <span className="sd-mon-fill text-chrome text-signal-grad">{pad(active + 1)}</span>
                <i className="sd-mon-scan" />
              </span>
              <p key={`t${active}`} className="sd-mon-title font-semiwide font-semibold">
                {cur?.title}
              </p>
            </div>
            <ol className="sd-seg">
              {items.map((it, i) => (
                <li key={it.title} data-on={i <= active || undefined} data-cur={i === active || undefined} />
              ))}
            </ol>
          </div>
        </div>
      </div>

      <ol className="sd-list lg:col-span-7">
        {items.map((it, i) => (
          <li
            key={it.title}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-i={i}
            data-cur={live && i === active ? "" : undefined}
            className="sd-row reveal group relative grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-x-6"
            style={{ "--d": `${Math.min(i, 3) * 70}ms` } as CSSProperties}
          >
            <span aria-hidden className="sd-num relative font-wide text-[2.5rem] leading-none font-semibold tabular-nums sm:text-[3.5rem]">
              <span className="sd-num-wire block">{pad(i + 1)}</span>
              <span className={`sd-num-fill text-chrome absolute inset-0 block ${live && i === active ? "text-signal-grad" : ""}`}>{pad(i + 1)}</span>
            </span>
            <div className="min-w-0 pt-0.5">
              <h3 className="sd-title font-semiwide text-lg font-semibold text-balance sm:text-xl">{it.title}</h3>
              {it.text && <p className="sd-text mt-2.5 max-w-xl leading-relaxed">{it.text}</p>}
            </div>
            <i aria-hidden className="sd-sweep" />
            <i aria-hidden className="sd-edge" />
          </li>
        ))}
      </ol>
    </div>
  );
}
