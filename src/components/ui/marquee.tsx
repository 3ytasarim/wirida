import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Endloses Laufband (adaptiert von 21st.dev „Marquee“ – tom_ui – und dem
 * Kontur-Laufband): reines CSS, weiche Ränder per Maske, Pause bei Hover,
 * steht still bei „Bewegung reduzieren“.
 */
export function Marquee({
  children,
  duration = 40,
  reverse = false,
  fade = 8,
  className,
  trackClassName,
}: {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  fade?: number;
  className?: string;
  trackClassName?: string;
}) {
  const mask = `linear-gradient(to right, transparent 0%, #000 ${fade}%, #000 ${100 - fade}%, transparent 100%)`;
  return (
    <div className={cn("group/marquee flex overflow-hidden", className)} style={{ maskImage: mask, WebkitMaskImage: mask }} aria-hidden>
      <div
        className={cn("marquee-track flex w-max shrink-0 group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none", trackClassName)}
        style={{ "--marquee-dur": `${duration}s`, animationDirection: reverse ? "reverse" : "normal" } as CSSProperties}
      >
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0">{children}</div>
      </div>
    </div>
  );
}
