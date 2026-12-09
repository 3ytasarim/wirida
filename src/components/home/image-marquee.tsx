/* Adaptiert von 21st.dev „CTA with Marquee“ (lyanchouss) – nur der Bildteil:
   zwei Reihen quadratischer Bilder, gegenläufig, pausieren unter dem Zeiger.
   WIRIDA-Anpassungen: obere Reihe verlinkt auf die Leistungen, weiche Ränder,
   bei reduzierter Bewegung stehen die Reihen. */

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Tile = { src: string; alt: string; href?: string };

function Row({ tiles, reverse, speed }: { tiles: Tile[]; reverse?: boolean; speed: number }) {
  const track = (hidden?: boolean) => (
    <ul className={cn("imq-track flex min-w-full shrink-0 items-center justify-around gap-[var(--imq-gap)]", reverse && "imq-rev")} aria-hidden={hidden || undefined}>
      {tiles.map((t, i) => {
        const tile = (
          <span className="relative block size-40 overflow-hidden rounded-2xl bg-ink-3 sm:size-48">
            <Image src={t.src} alt={hidden ? "" : t.alt} fill sizes="12rem" className="object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover/t:scale-105" />
          </span>
        );
        return (
          <li key={`${t.src}-${i}`} className="shrink-0">
            {t.href ? (
              <Link href={t.href} tabIndex={hidden ? -1 : undefined} aria-label={t.alt} className="group/t block">
                {tile}
              </Link>
            ) : (
              tile
            )}
          </li>
        );
      })}
    </ul>
  );
  return (
    <div className="imq-row flex gap-[var(--imq-gap)] overflow-hidden" style={{ ["--imq-dur" as string]: `${speed}s` }}>
      {track()}
      {track(true)}
    </div>
  );
}

export function ImageMarquee({ top, bottom, speed = 30, className }: { top: Tile[]; bottom: Tile[]; speed?: number; className?: string }) {
  return (
    <div className={cn("imq space-y-4", className)}>
      <Row tiles={top} reverse speed={speed} />
      <Row tiles={bottom} speed={speed} />
    </div>
  );
}
