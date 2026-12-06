import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „Corner Frame“ (kevingirelli/@delego): Sucher-Klammern an den
   Ecken. WIRIDA: Klammern fahren beim Einscrollen (.is-in am Eltern-Element) aus der Mitte
   in die Ecken und rasten ein – wie ein Kamera-Autofokus. */
const CORNERS = [
  ["top-left", { top: "var(--cf-inset)", left: "var(--cf-inset)", borderTopWidth: "var(--cf-t)", borderLeftWidth: "var(--cf-t)" }],
  ["top-right", { top: "var(--cf-inset)", right: "var(--cf-inset)", borderTopWidth: "var(--cf-t)", borderRightWidth: "var(--cf-t)" }],
  ["bottom-left", { bottom: "var(--cf-inset)", left: "var(--cf-inset)", borderBottomWidth: "var(--cf-t)", borderLeftWidth: "var(--cf-t)" }],
  ["bottom-right", { bottom: "var(--cf-inset)", right: "var(--cf-inset)", borderBottomWidth: "var(--cf-t)", borderRightWidth: "var(--cf-t)" }],
] as const;

export function CornerFrame({ children, size = "18px", thickness = "1.5px", inset = "14px", className }: { children?: ReactNode; size?: string; thickness?: string; inset?: string; className?: string }) {
  return (
    <div className={cn("relative", className)} style={{ "--cf-s": size, "--cf-t": thickness, "--cf-inset": inset } as CSSProperties}>
      {children}
      {CORNERS.map(([k, st]) => (
        <span key={k} aria-hidden data-corner={k} className="cf-corner pointer-events-none absolute border-0 border-solid border-white/80" style={{ width: "var(--cf-s)", height: "var(--cf-s)", ...st }} />
      ))}
    </div>
  );
}
