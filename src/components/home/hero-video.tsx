"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Hintergrundvideo, das erst NACH dem Seitenaufbau geladen wird.
 * So bleibt das Standbild/die Überschrift das LCP-Element (PageSpeed).
 */
export function LazyVideo({ src, className, label = "Video" }: { src: string; className?: string; label?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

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
    <>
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
      {ready && (
        <button
          type="button"
          onClick={() => {
            const v = ref.current;
            if (!v) return;
            if (v.paused) {
              v.play();
              setPaused(false);
            } else {
              v.pause();
              setPaused(true);
            }
          }}
          aria-label={paused ? `${label} abspielen` : `${label} pausieren`}
          className="absolute right-5 bottom-5 z-20 grid size-11 place-items-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md hover:bg-black/50 sm:right-8 sm:bottom-8"
        >
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      )}
    </>
  );
}
