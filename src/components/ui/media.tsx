import Image from "next/image";
import { cn } from "@/lib/cn";

const VARIANT = /\.w(\d+)\.webp$/;
const WIDTHS = [640, 1280, 1920];

/** srcset für Admin-Uploads (name.w1920.webp → name.w640.webp, name.w1280.webp, …). */
function uploadSrcSet(src: string) {
  const m = src.match(VARIANT);
  if (!m) return null;
  const max = Number(m[1]);
  const ws = [...WIDTHS.filter((w) => w < max), max];
  return ws.map((w) => `${src.replace(VARIANT, `.w${w}.webp`)} ${w}w`).join(", ");
}

type Props = {
  src?: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Text im Platzhalter, wenn noch kein Bild gepflegt ist (z. B. Bereichsname). */
  label?: string;
};

/**
 * Bild in einem positionierten Rahmen (Eltern-Element bestimmt die Größe).
 * Ohne Bild erscheint ein neutraler, markengerechter Platzhalter.
 */
export function Media({ src, alt, sizes = "100vw", priority, className, imgClassName, label }: Props) {
  if (!src) {
    return (
      <div className={cn("media-ph", className)} aria-hidden={!label} role={label ? "img" : undefined} aria-label={label}>
        {label && (
          <span aria-hidden="true" className="absolute bottom-4 left-4 z-10 text-[10px] font-semibold tracking-[0.3em] text-white/30 uppercase">{label}</span>
        )}
      </div>
    );
  }
  const srcSet = uploadSrcSet(src);
  if (srcSet) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- eigene WebP-Varianten, kein Optimizer nötig
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", imgClassName, className)}
      />
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", imgClassName, className)} />;
}
