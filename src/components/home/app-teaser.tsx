"use client";

import { CalendarDays, Camera, CircleCheck, FileText, Gauge } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Container } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { AppPhone3D, type AppScreen } from "./app-phone-3d";

const screen = (name: string, cardY: number, lift: boolean, extra: Pick<AppScreen, "tap" | "pulse"> = {}): AppScreen => ({ src: `/images/app/${name}.webp`, card: `/images/app/karte-${name}.webp`, cardY, lift, ...extra });

const POINTS = [
  { label: "Digitale Schadenmeldung", Icon: Camera, screen: screen("schaden", 0.72, false, { tap: [0.5, 0.922], pulse: [[0.497, 0.304], [0.497, 0.387]] }) },
  { label: "Terminvereinbarung", Icon: CalendarDays, screen: screen("termin", 0.543, true, { tap: [0.5, 0.922] }) },
  { label: "Digitale Auftragsfreigabe", Icon: CircleCheck, screen: screen("angebot", 0.589, true, { tap: [0.5, 0.861] }) },
  { label: "Reparaturstatus", Icon: Gauge, screen: screen("status", 0.306, true, { pulse: [[0.13, 0.549]] }) },
  { label: "Dokumente & Rechnungen", Icon: FileText, screen: screen("unterlagen", 0.79, false, { pulse: [[0.79, 0.351]] }) },
];
const SCREENS = POINTS.map((p) => p.screen);
const HOLD = 4600;

/** Ankündigung der WIRIDA-App (Startseite, direkt nach dem Schadensprozess). Noch kein Store-Link – die App ist nicht veröffentlicht. */
export function AppTeaser() {
  const root = useRef<HTMLElement>(null);
  const tap = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const running = ready && visible;

  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const press = setTimeout(() => tap.current?.(), HOLD - 420);
    const next = setTimeout(() => setActive((i) => (i + 1) % POINTS.length), HOLD);
    return () => {
      clearTimeout(press);
      clearTimeout(next);
    };
  }, [running, active]);

  return (
    <section ref={root} data-theme="dark" className="app-t relative isolate overflow-hidden bg-ink py-20 sm:py-28" aria-labelledby="app-title">
      <Container className="grid lg:grid-cols-2 lg:gap-x-8">
        <div className="lg:self-end">
          <h2 id="app-title" className="reveal font-wide display-md font-semibold text-balance uppercase">
            <span className="block">Ihr Fahrzeug.</span> <span className="block">Ihr Service.</span> <span className="block text-chrome">Ihre App.</span>
          </h2>
          <p className="reveal mt-6 font-semiwide text-xl leading-snug font-semibold text-signal sm:text-2xl">WIRIDA – Ihr Fahrzeugservice für die Hosentasche.</p>
          <p className="reveal mt-5 max-w-xl pr-10 text-lg leading-relaxed text-white/70 sm:pr-0">
            Melden Sie Schäden, verwalten Sie Ihre Fahrzeugaufträge und bleiben Sie jederzeit über den aktuellen Bearbeitungsstatus informiert.
          </p>
        </div>

        {/* mobil steht das Telefon zwischen Text und Liste */}
        <div className="relative mt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center">
          <AppPhone3D screens={SCREENS} active={active} onTap={tap} onReady={onReady} />
        </div>

        <div>
          <ul className="mt-10 max-w-md pr-10 sm:pr-0 lg:mt-8">
            {POINTS.map(({ label, Icon }, i) => (
              <li key={label} className="reveal" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={cn("app-pt", i === active && "is-on", i === active && running && "is-run")} style={{ "--hold": `${HOLD}ms` } as CSSProperties}>
                  <Icon className="size-6 shrink-0" strokeWidth={1.7} aria-hidden /> {label}
                </button>
              </li>
            ))}
          </ul>
          <p className="reveal app-soon mt-9 inline-flex min-h-14 items-center gap-3 rounded-full px-8 font-semiwide text-[15px] font-semibold">
            <i aria-hidden /> Demnächst verfügbar
          </p>
        </div>
      </Container>
    </section>
  );
}
