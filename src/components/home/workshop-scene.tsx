"use client";

/* „Alles aus einer Hand.“ – Werkstatt-Szene als Endlosvideo (ohne Ton):
   Halle dunkel → Licht geht an → Team kommt und arbeitet → Licht aus, von vorn.
   Läuft nur, solange der Rahmen sichtbar ist. Bei reduzierter Bewegung oder gesperrtem
   Autoplay (z. B. Stromsparmodus) steht das fertige Bild.
   Der Wandtext ist echtes HTML/SVG in der Perspektive der Rückwand. */

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/logo";
import { cn } from "@/lib/cn";

const DIR = "/werkstatt-szene/";
const V = "?v=5"; // bei neuen Renderdateien hochzählen

export function WorkshopScene({ className }: { className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (!visible || reduced.matches) {
        v.pause();
        return;
      }
      v.muted = true;
      v.play().then(
        () => setStill(false),
        (e: DOMException) => {
          if (e.name === "NotAllowedError") setStill(true);
        },
      );
    };
    const io = new IntersectionObserver(
      (e) => {
        visible = e[e.length - 1].isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    reduced.addEventListener("change", sync);
    return () => {
      io.disconnect();
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className={className}>
      <div
        className={cn("wks-scene", still && "is-still")}
        data-cta-free
        role="img"
        aria-label="Werkstatt von WIRIDA: Ein Techniker arbeitet am Rad einer Limousine auf der Hebebühne, ein zweiter prüft einen Transporter mit geöffneter Motorhaube am Diagnosetablet."
      >
        <video ref={video} poster={`${DIR}start.webp${V}`} width={1280} height={888} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} aria-hidden>
          <source src={`${DIR}werkstatt-s.mp4${V}`} type="video/mp4" media="(max-width: 767px)" />
          <source src={`${DIR}werkstatt-l.mp4${V}`} type="video/mp4" />
        </video>
        {/* Standbild: nur bei reduzierter Bewegung oder gesperrtem Autoplay eingeblendet */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="wks-still" src={`${DIR}ende.webp${V}`} width={1280} height={888} alt="" loading="lazy" decoding="async" />
        <div className="wks-wall" aria-hidden>
          <Logo className="wks-logo" title="" />
          <span>Alles aus einer Hand.</span>
        </div>
      </div>
    </div>
  );
}
