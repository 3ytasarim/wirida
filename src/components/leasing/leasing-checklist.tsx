"use client";

import { useState } from "react";
import { Check, Printer } from "lucide-react";
import { LEASING_CHECKLIST } from "@/content/leasing";

const TOTAL = LEASING_CHECKLIST.reduce((n, g) => n + g.items.length, 0);

/** Abhakbare Checkliste zur Rückgabe. Die Auswahl bleibt im Browser und wird nirgends gespeichert. */
export function LeasingChecklist() {
  const [done, setDone] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setDone((cur) => {
      const next = new Set(cur);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className="mt-12 sm:mt-14">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <p className="font-semiwide text-lg font-semibold tabular-nums" aria-live="polite">
          {done.size} von {TOTAL} erledigt
        </p>
        <span aria-hidden className="lr-bar min-w-40 flex-1">
          <i style={{ transform: `scaleX(${done.size / TOTAL})` }} />
        </span>
        <button type="button" onClick={() => window.print()} className="lr-print inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-[15px] font-semibold">
          <Printer className="size-4" aria-hidden /> Drucken
        </button>
      </div>
      <div className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {LEASING_CHECKLIST.map((g) => (
          <fieldset key={g.title}>
            <legend className="font-semiwide text-xl font-semibold">{g.title}</legend>
            <ul className="mt-4">
              {g.items.map((t) => (
                <li key={t}>
                  <label className="lr-check flex min-h-12 cursor-pointer items-center gap-3.5 py-2 leading-snug">
                    <input type="checkbox" className="sr-only" checked={done.has(t)} onChange={() => toggle(t)} />
                    <span aria-hidden className="lr-box">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                    <span className="lr-label">{t}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </div>
    </div>
  );
}
