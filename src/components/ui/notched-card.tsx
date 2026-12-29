import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { W_MARK } from "@/components/site/logo-paths";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „Notched Project Card“ (maudbenaddi): Das Titelbild hat
   unten rechts eine runde Aussparung, in der der Pfeil sitzt; die Kante läuft mit
   Hohlkehlen in den Schnitt. Die Aussparung ist in der Seitenfarbe gemalt
   (`--color-ink`, wechselt mit dem Theme). WIRIDA: Bild schwarzweiß, Farbe kehrt bei
   Hover/Fokus zurück; Nummer + Titel im Bild, next/image.
   Ohne `href` reine Darstellung: keine Verlinkung, keine Nummer, in der Aussparung sitzt die Bildmarke. */

const DISC = 60; // Pfeil-Scheibe
const BLOCK = 76; // Aussparung (Radius = BLOCK − DISC/2)
const FILLET = 24; // Hohlkehle am Übergang
const SURFACE = "var(--color-ink)";

export function NotchedCard({ href, title, text, image, alt, index, className, style }: { href?: string; title: string; text: string; image: string; alt: string; index?: number; className?: string; style?: CSSProperties }) {
  const body = (
    <>
      <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-ink-3">
          <Image
            src={image}
            alt={alt}
            fill
            sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw"
            className="object-cover grayscale transition-[filter,scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-hover:grayscale-0 group-focus-visible:grayscale-0"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
          {href && index != null && <span className="absolute top-4 left-4 rounded-full border border-white/40 bg-black/30 px-2.5 py-1 font-mono text-[11px] tracking-[0.14em] text-white backdrop-blur-md">{String(index + 1).padStart(2, "0")}</span>}
        </div>

        {/* Aussparung: Block mit konkaver Ecke + je eine Hohlkehle an rechter und unterer Kante */}
        <div aria-hidden className="absolute right-0 bottom-0" style={{ width: BLOCK, height: BLOCK, borderTopLeftRadius: BLOCK - DISC / 2, background: SURFACE }} />
        {[
          { bottom: BLOCK, right: 0 },
          { bottom: 0, right: BLOCK },
        ].map((pos, i) => (
          <div key={i} aria-hidden className="absolute" style={{ ...pos, width: FILLET, height: FILLET, background: `radial-gradient(circle at top left, transparent ${FILLET - 0.5}px, ${SURFACE} ${FILLET}px)` }} />
        ))}

        {href ? (
          <span
            aria-hidden
            className="absolute right-0 bottom-0 flex items-center justify-center rounded-full border border-[rgb(var(--fg)/0.16)] bg-[rgb(var(--fg)/0.06)] text-[var(--fg-hi)] transition-[background-color,color,scale] duration-300 group-hover:scale-105 group-hover:bg-[var(--fg-hi)] group-hover:text-[var(--color-ink)]"
            style={{ width: DISC, height: DISC }}
          >
            <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        ) : (
          <span aria-hidden className="absolute right-0 bottom-0 flex items-center justify-center rounded-full border border-[rgb(var(--fg)/0.16)] bg-[rgb(var(--fg)/0.06)] text-signal" style={{ width: DISC, height: DISC }}>
            <svg viewBox="18 22 500 200" className="w-8">
              <path d={W_MARK} fill="currentColor" />
            </svg>
          </span>
        )}
      </div>

      <h3 className="mt-5 font-semiwide text-xl font-semibold tracking-[0.02em] text-[var(--fg-hi)] uppercase" style={{ hyphens: "auto", WebkitHyphens: "auto" }}>{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[rgb(var(--fg)/0.62)]">{text}</p>
    </>
  );
  if (!href) {
    return (
      <div className={cn("group flex flex-col", className)} style={style}>
        {body}
      </div>
    );
  }
  return (
    <Link href={href} className={cn("group flex flex-col rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fg)/0.6)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--color-ink)]", className)} style={style}>
      {body}
    </Link>
  );
}
