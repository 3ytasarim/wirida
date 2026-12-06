import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Merkmal-Kacheln mit „Render“-Auftritt beim Einscrollen (.reveal → .is-in):
 * Ikonen zeichnen ihre Linien, der Text steht erst als Kontur und wird von einer
 * hellen Bearbeitungskante in Chrom gefüllt – wie der Werkzeugweg einer CNC-Maschine.
 * Unten zieht eine Haarlinie nach. Hover lässt die Kante erneut durchlaufen.
 * Reines CSS; ohne Bewegung bei prefers-reduced-motion.
 */
export function RenderFeatures({ items, className }: { items: { icon: LucideIcon; label: string }[]; className?: string }) {
  return (
    <ul className={`grid gap-px bg-white/[0.08] sm:grid-cols-2 ${className ?? ""}`}>
      {items.map(({ icon: Icon, label }, i) => (
        <li key={label} className="reveal rc group relative flex items-center gap-4 overflow-hidden bg-ink-2 p-5" style={{ "--rc": `${i * 160}ms` } as CSSProperties}>
          <Icon className="rc-icon size-5 shrink-0 text-silver" aria-hidden />
          <span className="relative font-medium">
            <span className="rc-wire block">{label}</span>
            <span aria-hidden className="rc-fill absolute inset-0 block text-chrome">
              {label}
            </span>
          </span>
          <span aria-hidden className="rc-scan" />
          <span aria-hidden className="rc-path" />
        </li>
      ))}
    </ul>
  );
}
