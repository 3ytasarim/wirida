"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/cn";
import { NAV_GROUPS, isActive } from "./nav";

export function Sidebar({ user, newCount, logout }: { user: { name: string; email: string }; newCount: number; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const nav = (
    <nav aria-label="Admin-Navigation" className="adm-scroll -mx-1 flex flex-1 flex-col gap-4 overflow-y-auto px-1">
      {NAV_GROUPS.map((g) => (
        <div key={g.label || "main"}>
          {g.label && (
            <p className="mb-1 flex items-center gap-2 px-3 text-[10px] font-semibold tracking-[0.28em] text-white/30 uppercase">
              {g.label}
              <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
            </p>
          )}
          <div className="flex flex-col gap-px">
            {g.items.map((n) => {
              const active = isActive(n.href, pathname);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-[background-color,color] duration-200 lg:min-h-10",
                    active
                      ? "bg-gradient-to-r from-white/[0.13] to-white/[0.03] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]"
                      : "text-white/55 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  {active && <span aria-hidden className="absolute start-0 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-white to-[#9a9da3] shadow-[0_0_12px_rgb(255_255_255/0.6)]" />}
                  <n.icon className={cn("size-[18px] transition-colors", active ? "text-white" : "text-white/40 group-hover:text-white/80")} aria-hidden />
                  {n.label}
                  {n.badge && newCount > 0 && (
                    <span className="ms-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-black tabular-nums shadow-[0_0_14px_rgb(255_255_255/0.45)]">{newCount}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="mt-4 space-y-2">
      <a href="/" target="_blank" rel="noopener" className="flex min-h-10 items-center justify-between gap-3 rounded-xl border border-white/10 px-3 text-sm text-white/60 transition hover:border-white/25 hover:text-white">
        Website ansehen
        <ExternalLink className="size-4" aria-hidden />
      </a>
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-white to-[#8d9096] text-sm font-bold text-black">{user.name.slice(0, 1)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{user.name}</span>
          <span className="block truncate text-xs text-white/45">{user.email}</span>
        </span>
        <form action={logout}>
          <button aria-label="Abmelden" title="Abmelden" className="grid size-10 place-items-center rounded-xl text-white/55 transition hover:bg-white/10 hover:text-white">
            <LogOut className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );

  const brand = (
    <div className="px-2 pt-2">
      <Logo className="h-7 w-auto" />
      <p className="mt-2.5 flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-white/40 uppercase">
        <span aria-hidden className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgb(52_211_153/0.8)]" />
        Admin-Panel
      </p>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-[#060607]/75 px-4 backdrop-blur-xl lg:hidden">
        <Logo className="h-6 w-auto" />
        <button type="button" aria-label="Menü öffnen" aria-expanded={open} onClick={() => setOpen(true)} className="relative grid size-11 place-items-center rounded-xl hover:bg-white/10">
          <Menu className="size-5" />
          {newCount > 0 && <span aria-hidden className="absolute top-2.5 right-2.5 size-2 rounded-full bg-white shadow-[0_0_8px_white]" />}
        </button>
      </div>
      <aside className="adm-glass fixed inset-y-3 start-3 z-30 hidden w-64 flex-col rounded-[28px] p-4 lg:flex">
        <div className="mb-6">{brand}</div>
        {nav}
        {footer}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Schließen" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col border-e border-white/10 bg-[#0b0c0e]/95 p-4 backdrop-blur-2xl">
            <div className="mb-6 flex items-start justify-between">
              {brand}
              <button type="button" aria-label="Schließen" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-xl hover:bg-white/10">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
