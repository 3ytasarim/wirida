"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { Camera, Check } from "lucide-react";
import { STOCK_SCENE } from "@/content/stock";
import { cn } from "@/lib/cn";

/* Adaptiert von 21st.dev „Features With Panel“ (ScrollX UI): Liste links, klebendes
   Medien-Panel rechts, mobil klappt das Panel unter dem aktiven Schritt auf.
   WIRIDA: statt Videos ein echtes Foto je Schritt, das wie in einer Render-Software
   entsteht – Kanten-Pass, Scan-Kante, Denoise, HUD. Autoplay nur im Sichtfeld,
   pausiert bei Hover/Fokus, ohne Bewegung bei prefers-reduced-motion. */

const EASE = [0.16, 1, 0.3, 1] as const;
const STEP_MS = 6500;

type Step = { title: string; text: string; img: string; alt: string; hud: string[] };

const STEPS: Step[] = [
  { title: "Melden", text: "Fotos und Eckdaten per WhatsApp oder Formular senden – in zwei Minuten erledigt.", img: STOCK_SCENE.damage, alt: "Beschädigter Kotflügel", hud: ["3 Fotos empfangen", "Eckdaten vollständig"] },
  { title: "Bewerten", text: "Wir prüfen den Schaden, nennen den Aufwand und klären die Kostenübernahme.", img: STOCK_SCENE.assess, alt: "Unfallfahrzeug mit beschädigter Front", hud: ["Schadenzone erfasst", "Kostenübernahme geklärt"] },
  { title: "Reparieren", text: "Fachgerechte Instandsetzung mit moderner Technik. Auf Wunsch mit Ersatzfahrzeug.", img: STOCK_SCENE.polish, alt: "Lackoberfläche wird poliert", hud: ["Karosserie instand gesetzt", "Lack abgestimmt"] },
  { title: "Übergeben", text: "Qualitätskontrolle, Reinigung und Übergabe – oder wir bringen das Fahrzeug zurück.", img: STOCK_SCENE.car, alt: "Fertiges Fahrzeug bei Nacht", hud: ["Qualitätskontrolle", "Bereit zur Übergabe"] },
];

/** Zählt „Samples“ hoch wie ein Path-Tracer. */
function useSamples(run: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0 - 900) / 2600));
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 1024));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return n;
}

/**
 * Render-Szene: 1) Kanten-Pass (SVG-Faltung → helle Linien auf Schwarz),
 * 2) Scan-Kante legt das verrauschte Bild frei, Rauschen und Unschärfe klingen ab
 * („Denoise“), 3) HUD mit Sample-Zähler und Status-Chips.
 */
function RenderScene({ step, run }: { step: Step; run: number }) {
  const fid = useId().replace(/:/g, "");
  const n = useSamples(run);
  const done = n >= 1024;
  return (
    <div data-theme="dark" className="absolute inset-0">
      <svg aria-hidden className="absolute size-0">
        <filter id={`edge-${fid}`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="3.2" />
            <feFuncG type="linear" slope="3.2" />
            <feFuncB type="linear" slope="3.2" />
          </feComponentTransfer>
        </filter>
        <filter id={`noise-${fid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={run % 7} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>

      {/* 1 · Kanten-Pass */}
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1] }} transition={{ duration: 1.2, times: [0, 0.5, 1], ease: "easeOut" }}>
        <Image src={step.img} alt="" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" style={{ filter: `url(#edge-${fid})` }} />
      </motion.div>

      {/* 2 · Beauty-Pass mit Denoise, per Scan-Kante freigelegt */}
      <motion.div className="absolute inset-0" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ delay: 0.9, duration: 2.2, ease: [0.65, 0, 0.35, 1] }}>
        <motion.div className="absolute inset-0" initial={{ filter: "blur(10px) grayscale(1) brightness(.8)" }} animate={{ filter: "blur(0px) grayscale(.15) brightness(1)" }} transition={{ delay: 0.9, duration: 2.8, ease: [0.16, 1, 0.3, 1] }}>
          <Image src={step.img} alt={step.alt} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
        </motion.div>
        <motion.svg aria-hidden className="absolute inset-0 size-full mix-blend-overlay" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ delay: 1.4, duration: 2.4, ease: "easeOut" }}>
          <rect width="100%" height="100%" filter={`url(#noise-${fid})`} />
        </motion.svg>
      </motion.div>
      <motion.span
        aria-hidden
        className="absolute inset-y-0 w-px bg-white shadow-[0_0_24px_5px_rgb(255_255_255/0.55)]"
        initial={{ left: "0%", opacity: 0 }}
        animate={{ left: "100%", opacity: [0, 1, 1, 0] }}
        transition={{ delay: 0.9, duration: 2.2, ease: [0.65, 0, 0.35, 1] }}
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/50" />

      {/* 3 · HUD */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 font-mono text-[10px] tracking-[0.14em] text-white/70 uppercase">
        <span className="flex items-center gap-2">
          <span className={cn("size-1.5 rounded-full", done ? "bg-white shadow-[0_0_8px_white]" : "animate-pulse bg-white/60")} />
          {done ? "Gerendert" : "Rendering"}
        </span>
        <span className="tabular-nums">{String(n).padStart(4, "0")} / 1024 spp</span>
      </div>
      <div aria-hidden className="absolute inset-x-5 top-12 h-px bg-white/10">
        <div className="h-full bg-white/80" style={{ width: `${(n / 1024) * 100}%` }} />
      </div>
      <div className="absolute inset-x-5 bottom-5 flex flex-wrap gap-2">
        {step.hud.map((h, i) => (
          <motion.span
            key={h}
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 3.3 + i * 0.25, duration: 0.6, ease: EASE }}
            className="flex items-center gap-2 border border-white/20 bg-black/45 px-3 py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md"
          >
            <Check className="size-3.5" aria-hidden /> {h}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function Panel({ step, run }: { step: number; run: number }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden border border-white/12 bg-[radial-gradient(120%_90%_at_50%_0%,#24262b,#0b0c0e_70%)] shadow-[0_40px_80px_-40px_black]">
      <span aria-hidden className="absolute inset-x-[12%] top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} className="absolute inset-0" initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.4, ease: EASE }}>
          <RenderScene step={STEPS[step]} run={run} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function ProcessPanel() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.35 });
  const reduce = useReducedMotion() ?? false;
  const auto = inView && !paused && !reduce;

  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => {
      setActive((a) => (a + 1) % STEPS.length);
      setRun((r) => r + 1);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [auto, active, run]);

  const choose = (i: number) => {
    setActive(i);
    setRun((r) => r + 1);
  };

  return (
    <div ref={box} className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-16" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <ol className="lg:col-span-5">
        {STEPS.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.title} className="reveal relative border-t border-white/10 last:border-b" style={{ ["--d" as string]: `${i * 110}ms` }}>
              <button type="button" aria-expanded={on} aria-controls="ablauf-panel" onClick={() => choose(i)} className="group relative flex min-h-16 w-full items-start gap-5 py-6 text-left">
                <span className={cn("relative z-10 grid size-11 shrink-0 place-items-center rounded-full border font-wide text-xs font-semibold transition duration-500", on ? "border-white bg-white text-ink shadow-[0_0_24px_rgb(var(--fg)/0.35)]" : i < active ? "border-white/60 bg-ink text-white" : "border-white/20 bg-ink text-white/50 group-hover:border-white/50")}>
                  {/* Aktiver Schritt: Signal-Ring pulsiert nach außen */}
                  {on && !reduce && (
                    <motion.span key={run} aria-hidden className="absolute inset-0 rounded-full border border-white" initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 1.6, ease: EASE, repeat: Infinity, repeatDelay: 0.4 }} />
                  )}
                  <AnimatePresence mode="wait" initial={false}>
                    {i < active ? (
                      <motion.span key="ok" initial={{ scale: 0.4, opacity: 0, rotate: -45 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                        <Check className="size-4" aria-hidden />
                        <span className="sr-only">erledigt</span>
                      </motion.span>
                    ) : (
                      <motion.span key="nr" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: EASE }}>
                        {String(i + 1).padStart(2, "0")}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="min-w-0 flex-1 pt-2">
                  <span className={cn("block font-semiwide text-xl font-semibold uppercase transition-colors duration-500", on ? "text-white" : "text-white/45 group-hover:text-white/75")}>{s.title}</span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="block overflow-hidden">
                        <span className="block pt-3 leading-relaxed text-white/60">{s.text}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                {/* Render-Fortschritt des aktiven Schritts */}
                {on && (
                  <span aria-hidden className="absolute -top-px left-0 h-px w-full overflow-hidden">
                    <motion.span key={`${run}-${auto}`} className="block h-full origin-left bg-gradient-to-r from-white/40 to-white" initial={{ scaleX: auto ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: auto ? STEP_MS / 1000 : 0, ease: "linear" }} />
                  </span>
                )}
              </button>
              {/* Fortschritts-Schiene: verbindet die Schritte und läuft im Takt des Autoplays */}
              {i < STEPS.length - 1 && (
                <span aria-hidden className="pointer-events-none absolute hidden lg:block top-[4.25rem] -bottom-6 left-[1.375rem] w-px -translate-x-1/2 bg-white/10">
                  <motion.span
                    key={`${run}-${i < active ? "d" : on ? "a" : "o"}`}
                    className="absolute inset-x-0 top-0 bg-gradient-to-b from-white/50 to-white"
                    initial={{ height: i < active ? "100%" : "0%" }}
                    animate={{ height: i < active || (on && !auto) ? (on ? "0%" : "100%") : on ? "100%" : "0%" }}
                    transition={{ duration: on && auto ? STEP_MS / 1000 : 0.35, ease: on && auto ? "linear" : EASE }}
                  >
                    {on && auto && <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-white shadow-[0_0_12px_3px_rgb(255_255_255/0.6)]" />}
                  </motion.span>
                </span>
              )}
              {/* Mobil: Panel klappt unter dem aktiven Schritt auf */}
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden lg:hidden">
                    <div className="pb-6">
                      <Panel step={i} run={run} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      <div id="ablauf-panel" className="sticky top-[calc(var(--header-h)+2rem)] hidden lg:col-span-7 lg:block" aria-live="off">
        <Panel step={active} run={run} />
        <p className="mt-4 flex items-center justify-between text-[10px] font-semibold tracking-[0.25em] text-white/40 uppercase">
          <span className="flex items-center gap-2">
            <Camera className="size-3.5" /> Schritt {active + 1} / {STEPS.length}
          </span>
          <span>{STEPS[active].title}</span>
        </p>
      </div>
    </div>
  );
}
