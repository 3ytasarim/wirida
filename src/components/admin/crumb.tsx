"use client";

import { usePathname } from "next/navigation";
import { findNav } from "./nav";

/** Kleine Ortsangabe über dem Seitentitel: „Inhalte / Leistungen“. */
export function AdminCrumb() {
  const hit = findNav(usePathname());
  if (!hit) return null;
  const same = hit.group === "Admin";
  return (
    <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-white/40 uppercase">
      <span aria-hidden className="h-px w-6 bg-gradient-to-r from-white/60 to-transparent" />
      {same ? "WIRIDA Admin" : hit.group}
      {!same && (
        <>
          <span aria-hidden className="text-white/20">/</span>
          <span className="text-white/60">{hit.item.label}</span>
        </>
      )}
    </p>
  );
}
