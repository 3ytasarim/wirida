"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Phone, Plus } from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/cn";
import { NAV } from "@/content/site";
import { ThemeToggle } from "./theme-toggle";
import { Media } from "@/components/ui/media";

type Service = { slug: string; title: string; tagline: string; image: string; imageAlt?: string };
type Props = { services: Service[]; phone: string };

const pad = (i: number) => String(i + 1).padStart(2, "0");

export function Header({ services, phone }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [svc, setSvc] = useState(0);
  const [mobileSvc, setMobileSvc] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [sub, setSub] = useState<number | null>(null);
  const [mobileSub, setMobileSub] = useState<number | null>(null);
  const subTimer = useRef<number>(0);
  const navRef = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const closeTimer = useRef<number>(0);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Menüs beim Seitenwechsel schließen (State-Reset während des Renderns statt im Effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setMega(false);
    setMobileSvc(false);
    setSub(null);
    setMobileSub(null);
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(false), setMega(false), setSub(null));
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  // Untermenü schließt bei Klick/Tipp außerhalb der Navigation (Tastatur & Touch)
  useEffect(() => {
    if (sub === null) return;
    const out = (e: PointerEvent) => !navRef.current?.contains(e.target as Node) && setSub(null);
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [sub]);

  const active = useCallback((href: string) => pathname === href || pathname.startsWith(href + "/"), [pathname]);
  const activeIdx = NAV.findIndex((n) => active(n.href) || !!n.children?.some((c) => active(c.href)));
  const target = hover ?? (mega ? 0 : sub ?? activeIdx);

  // Gleitende Hervorhebung: misst das Ziel-Element in der Navigationskapsel
  useLayoutEffect(() => {
    const el = target >= 0 ? items.current[target] : null;
    const nav = navRef.current;
    if (!el || !nav) return setPill(null);
    setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [target]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(false), 160);
  };
  const openSub = (i: number) => {
    window.clearTimeout(subTimer.current);
    setMega(false);
    setSub(i);
  };
  const closeSubSoon = () => {
    window.clearTimeout(subTimer.current);
    subTimer.current = window.setTimeout(() => setSub(null), 160);
  };

  // Über dem Video-Hero der Startseite bleibt der Kopf in beiden Themes dunkel.
  const overDarkHero = pathname === "/" && !scrolled && !mega && !open;
  // Insel-Form (andere Breite/Höhe) nur beim Scrollen: würde sie beim Öffnen des Mega-Menüs
  // greifen, rutscht der Button unter dem Mauszeiger weg → mouseleave → Menü flackert.
  const island = scrolled;
  const solid = mega && !scrolled;
  const tel = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "";

  return (
    <header className="hd fixed inset-x-0 top-0 z-50" data-theme={overDarkHero ? "dark" : undefined}>
      {/* ── Leiste ─────────────────────────────────────────── */}
      <div className={cn("hd-bar relative z-20 mx-auto", island && !open && "is-island", solid && !open && "is-solid")}>
        <div className="flex h-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-6">
          <Link href="/" aria-label="WIRIDA – Startseite" className="relative z-10 shrink-0 text-paper">
            <Logo className="h-7 w-auto sm:h-8" />
          </Link>

          <div className="relative z-10 flex items-center gap-1 sm:gap-1.5 lg:gap-3">
          {/* Navigationskapsel (Desktop) – rechtsbündig neben den Aktionen */}
          <nav aria-label="Hauptnavigation" className="hidden lg:block">
            <div ref={navRef} className="hd-nav relative flex items-center p-1" onMouseLeave={() => setHover(null)}>
              <span
                aria-hidden
                className="hd-pill absolute top-1 bottom-1 left-0"
                style={{ transform: `translateX(${pill?.x ?? 0}px)`, width: pill?.w ?? 0, opacity: pill ? 1 : 0 } as CSSProperties}
              />
              {NAV.map((n, i) =>
                n.href === "/leistungen" ? (
                  <button
                    key={n.href}
                    ref={(el) => {
                      items.current[i] = el;
                    }}
                    type="button"
                    aria-expanded={mega}
                    aria-controls="mega-leistungen"
                    onMouseEnter={() => (setHover(i), openMega())}
                    onMouseLeave={closeMegaSoon}
                    onClick={() => setMega((v) => !v)}
                    className={cn("hd-link", (active(n.href) || mega) && "is-on")}
                  >
                    {n.label}
                    <Plus className={cn("size-3 transition-transform duration-500", mega && "rotate-45")} aria-hidden />
                  </button>
                ) : n.children ? (
                  <div key={n.href} className="relative" onMouseEnter={() => (setHover(i), openSub(i))} onMouseLeave={closeSubSoon}>
                    <button
                      ref={(el) => {
                        items.current[i] = el;
                      }}
                      type="button"
                      aria-expanded={sub === i}
                      aria-controls={`sub-${i}`}
                      onClick={() => openSub(i)}
                      className={cn("hd-link", (n.children.some((c) => active(c.href)) || sub === i) && "is-on")}
                    >
                      {n.label}
                      <Plus className={cn("size-3 transition-transform duration-500", sub === i && "rotate-45")} aria-hidden />
                    </button>
                    <div id={`sub-${i}`} data-open={sub === i ? "" : undefined} inert={sub !== i} className="hd-sub absolute top-full right-0 pt-3">
                      <ul className="hd-sub-in w-80 border border-white/10 p-1.5">
                        {n.children.map((c, j) => (
                          <li key={c.href} className="hd-mi" style={{ "--i": j } as CSSProperties}>
                            <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="group/sub flex items-center gap-4 px-4 py-3 transition-colors hover:bg-white/[0.06]">
                              <span className="min-w-0 flex-1">
                                <span className="block font-semiwide text-[14px] font-semibold text-paper">{c.label}</span>
                                <span className="mt-0.5 block text-[12.5px] text-mute">{c.text}</span>
                              </span>
                              <ArrowUpRight className="size-4 -translate-x-1 opacity-40 transition-all duration-300 group-hover/sub:translate-x-0 group-hover/sub:opacity-100" aria-hidden />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <Link
                    key={n.href}
                    ref={(el) => {
                      items.current[i] = el;
                    }}
                    href={n.href}
                    onMouseEnter={() => (setHover(i), setMega(false), setSub(null))}
                    aria-current={active(n.href) ? "page" : undefined}
                    className={cn("hd-link", active(n.href) && "is-on")}
                  >
                    {n.label}
                  </Link>
                ),
              )}
            </div>
          </nav>
          <div className="flex items-center gap-1 sm:gap-1.5">
            {tel && (
              <a href={tel} aria-label={`Anrufen: ${phone}`} title={phone} className="hd-icon hidden xl:grid" data-cta="header-phone">
                <Phone className="size-4" aria-hidden />
              </a>
            )}
            <ThemeToggle />
            <button
              type="button"
              aria-label={open ? "Menü schließen" : "Menü öffnen"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className={cn("hd-burger grid size-12 place-items-center lg:hidden", open && "is-open")}
            >
              <span aria-hidden className="relative block h-3 w-6">
                <i />
                <i />
              </span>
            </button>
          </div>
          </div>
        </div>

        {/* ── Mega-Menü Leistungen (Desktop) ───────────────── */}
        <div
          id="mega-leistungen"
          data-open={mega ? "" : undefined}
          inert={!mega}
          onMouseEnter={openMega}
          onMouseLeave={closeMegaSoon}
          className="hd-mega absolute inset-x-0 top-full hidden pt-3 lg:block"
        >
          <div className="hd-mega-in grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3 border border-white/10 p-3">
            <ul className="grid content-start p-3">
              <li className="mb-3 flex items-baseline justify-between px-4 text-[11px] font-semibold tracking-[0.3em] text-mute uppercase">
                <span>Leistungen</span>
                <span className="tabular-nums">{String(services.length).padStart(2, "0")} Bereiche</span>
              </li>
              {services.map((s, i) => (
                <li key={s.slug} className="hd-mi" style={{ "--i": i } as CSSProperties}>
                  <Link
                    href={`/leistungen/${s.slug}`}
                    onMouseEnter={() => setSvc(i)}
                    onFocus={() => setSvc(i)}
                    className={cn("group/mi flex items-center gap-5 px-4 py-3 transition-colors", svc === i ? "bg-white/[0.06]" : "hover:bg-white/[0.03]")}
                  >
                    <span className="w-6 text-[11px] font-semibold tracking-[0.2em] text-mute tabular-nums">{pad(i)}</span>
                    <span className={cn("flex-1 font-semiwide text-[15px] font-semibold transition-colors", svc === i ? "text-paper" : "text-white/70")}>{s.title}</span>
                    <ArrowUpRight className={cn("size-4 transition-all duration-300", svc === i ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0")} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="relative flex min-h-[26rem] flex-col overflow-hidden bg-ink-3" data-theme="dark">
              {services.map((s, i) => (
                <div key={s.slug} className={cn("hd-prev absolute inset-0", svc === i && "is-on")}>
                  <Media src={s.image} alt="" sizes="520px" imgClassName="object-cover" />
                </div>
              ))}
              <div aria-hidden className="absolute inset-0 z-[3] bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="relative z-[4] mt-auto p-7">
                <p key={svc} className="hd-cap max-w-sm text-[15px] leading-relaxed text-paper/80">
                  {services[svc]?.tagline}
                </p>
                <Link href="/leistungen" className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.18em] text-paper uppercase">
                  Alle Leistungen <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobiles Menü ───────────────────────────────────── */}
      <div id="mobile-menu" className="hd-mob fixed inset-0 z-10 flex flex-col bg-ink lg:hidden" data-open={open ? "" : undefined} inert={!open} role="dialog" aria-modal="true" aria-label="Menü">
        <nav aria-label="Mobile Navigation" className="flex-1 overflow-y-auto px-5 pt-[calc(var(--header-h)+1.5rem)] pb-8 sm:px-8">
          <ul>
            {NAV.map((n, i) => (
              <li key={n.href} className="hd-mob-row border-b border-white/10" style={{ "--i": i } as CSSProperties}>
                {n.href === "/leistungen" ? (
                  <>
                    <button type="button" aria-expanded={mobileSvc} onClick={() => setMobileSvc((v) => !v)} className="hd-mob-link w-full">
                      <span className="hd-mob-num">{pad(i)}</span>
                      <span className="flex-1 text-left">{n.label}</span>
                      <Plus className={cn("size-6 transition-transform duration-500", mobileSvc && "rotate-45")} aria-hidden />
                    </button>
                    <div className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ gridTemplateRows: mobileSvc ? "1fr" : "0fr" }}>
                      <ul className="overflow-hidden">
                        {services.map((s, j) => (
                          <li key={s.slug}>
                            <Link href={`/leistungen/${s.slug}`} className="flex min-h-12 items-center gap-4 py-2 pl-10 text-[15px] text-white/70 hover:text-paper">
                              <span className="w-5 text-[10px] tracking-[0.2em] text-mute tabular-nums">{pad(j)}</span>
                              {s.title}
                            </Link>
                          </li>
                        ))}
                        <li className="pb-4" />
                      </ul>
                    </div>
                  </>
                ) : n.children ? (
                  <>
                    <button type="button" aria-expanded={mobileSub === i} onClick={() => setMobileSub((v) => (v === i ? null : i))} className="hd-mob-link w-full">
                      <span className="hd-mob-num">{pad(i)}</span>
                      <span className="flex-1 text-left">{n.label}</span>
                      <Plus className={cn("size-6 transition-transform duration-500", mobileSub === i && "rotate-45")} aria-hidden />
                    </button>
                    <div className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ gridTemplateRows: mobileSub === i ? "1fr" : "0fr" }}>
                      <ul className="overflow-hidden">
                        {n.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} className="flex min-h-12 items-center gap-4 py-2 pl-10 text-[15px] text-white/70 hover:text-paper">
                              {c.label}
                            </Link>
                          </li>
                        ))}
                        <li className="pb-4" />
                      </ul>
                    </div>
                  </>
                ) : (
                  <Link href={n.href} aria-current={active(n.href) ? "page" : undefined} className="hd-mob-link">
                    <span className="hd-mob-num">{pad(i)}</span>
                    <span className="flex-1">{n.label}</span>
                    <ArrowUpRight className="size-6 opacity-40" aria-hidden />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="hd-mob-foot grid gap-3 border-t border-white/10 p-5 sm:p-8">
          <Link href="/schaden-melden" className="flex min-h-14 items-center justify-between bg-paper pr-2 pl-6 text-sm font-semibold tracking-[0.14em] text-ink uppercase">
            Schaden melden
            <span className="grid size-10 place-items-center bg-ink text-paper">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </Link>
          {tel && (
            <a href={tel} className="flex min-h-12 items-center justify-center gap-2 text-white/70">
              <Phone className="size-4" aria-hidden /> {phone}
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
