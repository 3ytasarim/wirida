"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/*
 * Adaptiert von 21st.dev „Expanded Map“ (Joly UI): echte Kartenkacheln, Kachel-für-Kachel-
 * Aufbau, federnd fallender Standort-Marker, Koordinaten, 3D-Neigung.
 * WIRIDA: Kartenbild ist selbst gehostet (OSM, einmalig erzeugt – keine Drittanbieter-
 * Anfragen der Besucher, DSGVO), monochrom je Theme; Aufbau startet beim Einscrollen.
 * Kartendaten © OpenStreetMap-Mitwirkende (ODbL), Kartografie CC BY-SA.
 */

/** Stuttgart-Mitte als Bezugspunkt für die Entfernungsangabe. */
const REF = { lat: 48.7784, lng: 9.18 };
function distanceKm(lat: number, lng: number) {
  const r = Math.PI / 180;
  const dφ = (REF.lat - lat) * r, dλ = (REF.lng - lng) * r;
  const a = Math.sin(dφ / 2) ** 2 + Math.cos(lat * r) * Math.cos(REF.lat * r) * Math.sin(dλ / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(4).replace(".", ",")}° ${v >= 0 ? pos : neg}`;


const COLS = 8;
const ROWS = 5;
// deterministische, „zufällige“ Ladereihenfolge der Kacheln (vom Marker nach außen + Streuung)
const TILES = Array.from({ length: COLS * ROWS }, (_, i) => {
  const x = i % COLS, y = Math.floor(i / COLS);
  const dist = Math.hypot(x - (COLS - 1) / 2, y - (ROWS - 1) / 2);
  const jitter = ((i * 37) % 11) / 11;
  return { i, delay: Math.round(dist * 110 + jitter * 160) };
});

export function MapVisual({
  slug,
  lat,
  lng,
  sizes = "(min-width:1024px) 50vw, 100vw",
  priority,
  tilt,
  className,
  hud = true,
}: {
  slug: string;
  lat: number;
  lng: number;
  sizes?: string;
  priority?: boolean;
  /** Karte neigt sich in 3D zum Zeiger (Karten auf Übersichtsseiten). */
  tilt?: boolean;
  className?: string;
  hud?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const coord = `${fmt(lat, "N", "S")} · ${fmt(lng, "O", "W")}`;
  const km = distanceKm(lat, lng);

  useEffect(() => {
    const el = root.current;
    const card = el?.closest<HTMLElement>(".geo-card");
    if (!el || !card) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        card.dataset.on = "";
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(card);

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) return () => io.disconnect();
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--px", x.toFixed(3));
      card.style.setProperty("--py", y.toFixed(3));
    };
    const leave = () => {
      card.style.setProperty("--px", "0");
      card.style.setProperty("--py", "0");
    };
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className={cn("mv absolute inset-0 overflow-hidden", tilt && "mv-tilt", className)}>
      <div className="mv-map absolute -inset-[4%]">
        <Image src={`/maps/${slug}-dark.webp`} alt="" fill sizes={sizes} priority={priority} className="mv-img mv-dark object-cover" />
        <Image src={`/maps/${slug}-light.webp`} alt="" fill sizes={sizes} className="mv-img mv-light object-cover" />
      </div>
      {/* Kacheln „laden“ vom Marker nach außen */}
      <div className="mv-tiles absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
        {TILES.map((t) => (
          <span key={t.i} className="mv-tile" style={{ "--t": `${t.delay}ms` } as CSSProperties} />
        ))}
      </div>
      <div className="mv-shade absolute inset-0" />

      {/* Marker */}
      <div className="mv-pin absolute top-1/2 left-1/2">
        <span className="mv-ring" />
        <span className="mv-ring mv-ring-2" />
        <svg viewBox="0 0 24 32" className="mv-drop relative block h-9 w-7 -translate-x-1/2 -translate-y-full">
          <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0Z" className="mv-drop-body" />
          <circle cx="12" cy="11.5" r="4" className="mv-drop-eye" />
        </svg>
      </div>

      {hud && (
        <>
          <span className="mv-hud absolute top-7 right-7 text-right font-mono text-[10.5px] leading-relaxed tracking-[0.12em] text-white/60 uppercase tabular-nums sm:top-9 sm:right-9">
            {coord}
            <span className="block text-white/40">{km} km bis Stuttgart-Mitte</span>
          </span>
          <span className="mv-osm absolute right-3 bottom-2 text-[9px] tracking-[0.04em] text-white/35">© OpenStreetMap-Mitwirkende</span>
        </>
      )}
    </div>
  );
}
