"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hintergrundvideo, das erst NACH dem Seitenaufbau geladen wird.
 * So bleibt das Standbild/die Überschrift das LCP-Element (PageSpeed).
 */
export function LazyVideo({ src, className }: { src: string; className?: string; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let idle: number | undefined;
    const start = () => {
      const run = () => {
        const v = ref.current;
        if (!v) return;
        v.src = src;
        v.play().catch(() => {});
      };
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(run, { timeout: 2500 });
      else idle = globalThis.setTimeout(run, 1200) as unknown as number;
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      onPlaying={() => setReady(true)}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"} ${className ?? ""}`}
    />
  );
}
