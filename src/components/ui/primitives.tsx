import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { ScrambleText } from "./scramble-text";

type BtnProps = {
  href: string;
  children: ReactNode;
  variant?: "chrome" | "ghost" | "dark";
  className?: string;
  external?: boolean;
  icon?: ReactNode;
  "data-cta"?: string;
};

/** Primär-/Sekundärbutton mit schräger Blade-Kante. */
export function Btn({ href, children, variant = "chrome", className, external, icon, ...rest }: BtnProps) {
  const cls = cn(
    "group relative inline-flex min-h-[52px] items-center justify-center gap-3 px-7 text-[13px] font-semibold tracking-[0.14em] uppercase transition-[background,color,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)] blade-btn active:scale-[.98]",
    variant === "chrome" && "bg-paper text-ink hover:bg-white",
    variant === "dark" && "bg-ink text-paper hover:bg-ink-4",
    variant === "ghost" && "bg-white/[0.07] text-paper backdrop-blur-md hover:bg-white/[0.14]",
    className,
  );
  const inner = (
    <>
      {icon}
      <span>{children}</span>
      {!icon && <ArrowUpRight className={cn("size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5", variant !== "chrome" && "text-signal")} aria-hidden />}
    </>
  );
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener" className={cls} data-cta={rest["data-cta"]}>
        {inner}
      </a>
    );
  return (
    <Link href={href} className={cls} data-cta={rest["data-cta"]}>
      {inner}
    </Link>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12", className)}>{children}</div>;
}

/**
 * Abschnitts-Label wie ein Messinstrument-Etikett: Haarlinien-Kapsel, pulsierender
 * Punkt, Mono-Schrift. Öffnet sich beim Einscrollen von links (globaler Reveal-Observer).
 */
/**
 * Abschnitts-Label: große Chrom-Nummer (rendert ein), Haarlinie, Label dekodiert sich
 * Zeichen für Zeichen und bekommt danach in Abständen einen Lichtreflex
 * (adaptiert: 21st.dev „Animated Shiny Text“). `tone="ink"` für helle Stahlflächen.
 */
export function Eyebrow({ children, className, index, tone }: { children: ReactNode; className?: string; index?: string; tone?: "ink" }) {
  return (
    <p className={cn("et reveal", tone === "ink" && "et-ink", className)}>
      {index ? (
        <>
          <span aria-hidden className="et-num">
            <span className="et-num-wire">{index}</span>
            <span className="et-num-fill">{index}</span>
          </span>
          <span aria-hidden className="et-rule" />
        </>
      ) : (
        <span aria-hidden className="et-slash" />
      )}
      {typeof children === "string" ? <ScrambleText text={children} className="et-txt" /> : <span className="et-txt">{children}</span>}
    </p>
  );
}

export function SectionTitle({ eyebrow, title, text, index, className, as: Tag = "h2" }: { eyebrow?: string; title: ReactNode; text?: ReactNode; index?: string; className?: string; as?: "h1" | "h2" }) {
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrow && <Eyebrow index={index}>{eyebrow}</Eyebrow>}
      <Tag className={cn("reveal font-wide display-md font-semibold uppercase", eyebrow && "mt-5")}>{title}</Tag>
      {text && <p className="reveal mt-6 max-w-2xl text-lg leading-relaxed text-white/65" style={{ ["--d" as string]: "80ms" }}>{text}</p>}
    </div>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
