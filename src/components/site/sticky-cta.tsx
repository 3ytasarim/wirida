"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * „Schaden melden“ bleibt beim Scrollen rechts sichtbar: Sobald der Hero-Button
 * (anchorId) oben aus dem Bild läuft, gleitet dieselbe Klinge rechts über dem
 * WhatsApp-Knopf ein. Am Seitenende (Footer-CTA sichtbar) zieht sie sich zurück.
 */
export function StickyCta({ href, anchorId, cta, label = "Schaden melden", aboveWhatsApp }: { href: string; anchorId: string; cta: string; label?: string; aboveWhatsApp?: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const anchor = document.getElementById(anchorId);
    const end = document.querySelector("footer");
    if (!anchor) return;
    let past = false;
    let atEnd = false;
    const sync = () => setShow(past && !atEnd);
    const io = new IntersectionObserver(([e]) => {
      past = !e.isIntersecting && e.boundingClientRect.top < 0;
      sync();
    });
    const io2 = new IntersectionObserver(([e]) => {
      atEnd = e.isIntersecting;
      sync();
    });
    io.observe(anchor);
    if (end) io2.observe(end);
    return () => {
      io.disconnect();
      io2.disconnect();
    };
  }, [anchorId]);

  return (
    <div className={cn("sticky-cta fixed right-4 z-40 sm:right-6", aboveWhatsApp ? "bottom-[5.25rem] sm:bottom-[6.25rem]" : "bottom-4 sm:bottom-6", show && "is-on")} inert={!show}>
      <Link
        href={href}
        data-cta={cta}
        className="group blade-btn inline-flex min-h-[52px] items-center gap-3 bg-paper pr-5 pl-6 text-[12.5px] font-semibold tracking-[0.14em] text-ink uppercase shadow-[0_22px_50px_-18px_rgb(0_0_0/0.7)] transition-colors hover:bg-white"
      >
        <span className="sticky-cta-dot" aria-hidden />
        {label}
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </Link>
    </div>
  );
}
