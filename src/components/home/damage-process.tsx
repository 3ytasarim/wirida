"use client";

import { Calculator, Camera, Handshake, KeyRound, ShieldCheck, Smartphone, Truck, Wrench, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { CarSide3D } from "@/components/home/car-side-3d";

export type DamageIcon = "phone" | "truck" | "camera" | "calc" | "handshake" | "wrench" | "check" | "key";
export type DamageStep = { title: string; short: string; text: string; icon: DamageIcon };

const ICONS: Record<DamageIcon, LucideIcon> = { phone: Smartphone, truck: Truck, camera: Camera, calc: Calculator, handshake: Handshake, wrench: Wrench, check: ShieldCheck, key: KeyRound };

const CAR_W = 168; // px, Ersatz-Fahrzeug (SVG), bis das 3D-Modell steht

/**
 * Schadensprozess (Startseite): sieben Schrittkarten, darunter eine Fahrbahn mit Stationen.
 * Sobald der Abschnitt sichtbar ist, fährt das Fahrzeug selbstständig von Station zu Station,
 * hält dort und lässt die Karte darüber aufleuchten; nach der letzten Station geht es zurück
 * zum Start. Stationen sind anklickbar. Bei reduced motion keine Fahrt, nur Klick.
 */
export function DamageProcess({ steps }: { steps: DamageStep[] }) {
  const sec = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const road = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const wheels = useRef<SVGGElement[]>([]);
  const trail = useRef<HTMLSpanElement>(null);
  const goRef = useRef<(i: number) => void>(() => {});
  const progress = useRef(0);
  const [carPx, setCarPx] = useState(CAR_W);
  const carRef = useRef(CAR_W);
  const [has3d, setHas3d] = useState(false);
  const [active, setActive] = useState(0);
  const n = steps.length;

  useEffect(() => {
    const s = sec.current, v = view.current, t = track.current, rd = road.current, c = car.current, tr = trail.current;
    if (!s || !v || !t || !rd || !c || !tr) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DWELL = 1500; // ms Halt an jeder Station
    let raf = 0, timer = 0, visible = false, cur = 0, driving = false;

    const apply = (p: number) => {
      progress.current = p;
      const cw = carRef.current;
      const x = p * (rd.clientWidth - cw);
      c.style.transform = `translate3d(${x + (cw - CAR_W) / 2}px,0,0)`;
      const deg = (x / (2 * Math.PI * 14 * (CAR_W / 240))) * 360;
      wheels.current.forEach((w) => w?.setAttribute("transform", `rotate(${deg})`));
      tr.style.width = `${Math.min(rd.clientWidth, Math.max(0, x + cw / 2))}px`;
    };
    // Kartenreihe so verschieben, dass die aktive Karte sichtbar (möglichst mittig) steht
    const focus = (i: number) => {
      const card = t.children[i] as HTMLElement | undefined;
      if (!card) return;
      const inner = v.clientWidth - parseFloat(getComputedStyle(v).paddingRight);
      const max = Math.max(0, t.scrollWidth - inner);
      const first = t.children[0] as HTMLElement;
      const want = card.offsetLeft - first.offsetLeft - (inner - card.offsetWidth) / 2;
      t.style.transform = `translate3d(${-Math.min(max, Math.max(0, want))}px,0,0)`;
    };
    const arrive = (i: number) => {
      cur = i;
      driving = false;
      setActive(i);
      focus(i);
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      if (reduced || !visible) return;
      timer = window.setTimeout(() => (cur >= n - 1 ? loop() : driveTo(cur + 1)), DWELL);
    };
    const driveTo = (i: number) => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      const from = progress.current, to = i / (n - 1);
      if (reduced || from === to) { apply(to); arrive(i); return; }
      driving = true;
      const dur = 420 + 260 * Math.abs(to - from) * (n - 1) ** 0.6;
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
        apply(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
        else arrive(i);
      };
      raf = requestAnimationFrame(step);
    };
    // Nach der letzten Station rechts hinausfahren, links wieder hereinkommen
    const roll = (from: number, to: number, dur: number, ease: (k: number) => number, done: () => void) => {
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        apply(from + (to - from) * ease(k));
        if (k < 1) raf = requestAnimationFrame(step);
        else done();
      };
      raf = requestAnimationFrame(step);
    };
    const loop = () => {
      const span = Math.max(1, rd.clientWidth - carRef.current);
      const out = rd.clientWidth / span + 0.05, back = -carRef.current / span - 0.05;
      driving = true;
      roll(progress.current, out, 900, (k) => k * k * k, () => {
        setActive(0);
        focus(0);
        tr.style.transition = "none";
        apply(back);
        void tr.offsetWidth;
        tr.style.transition = "";
        roll(back, 0, 1000, (k) => 1 - (1 - k) ** 3, () => arrive(0));
      });
    };
    goRef.current = (i: number) => driveTo(i);

    const layout = () => {
      carRef.current = window.innerWidth >= 1024 ? 200 : 140;
      setCarPx(carRef.current);
      apply(progress.current);
      focus(cur);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !driving) schedule();
        else if (!visible) clearTimeout(timer);
      },
      { threshold: 0.35 },
    );
    layout();
    io.observe(s);
    window.addEventListener("resize", layout);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", layout);
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  return (
    <section ref={sec} className="dp" aria-labelledby="dp-title">
      <div className="dp-stage">
        <div className="dp-head">
          <div>
            <p className="et-lite"><span aria-hidden className="dp-slash" />Schadensprozess</p>
            <h2 id="dp-title" className="mt-5 font-wide display-md font-semibold uppercase">Schritt für Schritt zurück auf die Straße.</h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
              Ob selbst finanzierte Reparatur oder Versicherungsschaden – wir begleiten Sie von der ersten Schadenmeldung bis zur Rückgabe Ihres Fahrzeugs. Unkompliziert, transparent, digital
              vernetzt und alles aus einer Hand.
            </p>
          </div>
          <p className="dp-count" aria-hidden>
            <b>{String(active + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
          </p>
        </div>

        <div ref={view} className="dp-view">
          <ol ref={track} className="dp-track">
            {steps.map((s, i) => {
              const Icon = ICONS[s.icon];
              return (
              <li key={s.title} className={cn("dp-card", i === active && "is-active", i < active && "is-done")} style={{ "--i": i } as CSSProperties}>
                <div className="dp-body">
                  <span aria-hidden className="dp-icon">
                    <Icon className="size-6" strokeWidth={1.6} />
                  </span>
                  <span aria-hidden className="dp-num">
                    <span className="dp-num-wire">{String(i + 1).padStart(2, "0")}</span>
                    <span className="dp-num-fill">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <h3 className="dp-title">{s.title}</h3>
                  <p className="dp-text">{s.text}</p>
                </div>
              </li>
              );
            })}
          </ol>
        </div>

        {/* Fahrbahn mit Stationen und fahrendem Fahrzeug */}
        <div className="dp-drive" style={{ "--car": `${carPx}px` } as CSSProperties}>
          <div ref={road} className="dp-road" aria-hidden>
            <span className="dp-lane" />
            <span ref={trail} className="dp-trail" />
            {steps.map((s, i) => (
              <span key={s.title} className={cn("dp-gate", i <= active && "is-on")} style={{ "--t": i / (n - 1) } as CSSProperties} />
            ))}
            <CarSide3D progress={progress} carPx={carPx} onReady={() => setHas3d(true)} />
            <div ref={car} className={cn("dp-car", has3d && "is-hidden")} style={{ width: CAR_W }}>
              <span className="dp-beam" />
              <svg viewBox="0 0 240 70" width={CAR_W} height={(CAR_W * 70) / 240}>
                <defs>
                  <linearGradient id="dp-paint" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#f6f7f9" />
                    <stop offset="0.38" stopColor="#c9cbd0" />
                    <stop offset="0.62" stopColor="#7a7d84" />
                    <stop offset="1" stopColor="#2b2d32" />
                  </linearGradient>
                  <linearGradient id="dp-glass" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#3a3f47" />
                    <stop offset="0.5" stopColor="#14161a" />
                    <stop offset="1" stopColor="#0a0b0d" />
                  </linearGradient>
                  <radialGradient id="dp-rim" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0.55" stopColor="#3a3d43" />
                    <stop offset="0.9" stopColor="#c9cbd0" />
                    <stop offset="1" stopColor="#6d7076" />
                  </radialGradient>
                  <filter id="dp-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
                </defs>
                <ellipse cx="122" cy="62" rx="112" ry="5" fill="#000" opacity="0.6" filter="url(#dp-soft)" />
                {/* Karosserie */}
                <path d="M10 50c0-6 4-9 12-10l34-3c12-11 28-17 52-19 24-2 44 1 62 10l16 8c14 1 28 3 36 6 6 2 9 5 9 9v4c0 2-2 3-4 3h-19a16 16 0 0 0-32 0H72a16 16 0 0 0-32 0H14c-3 0-4-2-4-4z" fill="url(#dp-paint)" />
                <path d="M24 41.5c40-3.5 120-4 196-0.5" stroke="#fff" strokeOpacity="0.7" strokeWidth="1" fill="none" />
                <path d="M18 49h208" stroke="#0c0d0f" strokeOpacity="0.35" strokeWidth="0.8" />
                {/* Fenster */}
                <path d="M66 37c12-10 26-14 42-15l2 15z" fill="url(#dp-glass)" />
                <path d="M116 22c18-1 34 2 48 10l6 5h-54z" fill="url(#dp-glass)" />
                <path d="M110 22.5v14.5" stroke="#9a9da3" strokeWidth="2.2" />
                <path d="M70 35c10-7 22-10 34-11" stroke="#fff" strokeOpacity="0.25" strokeWidth="1" fill="none" />
                {/* Licht */}
                <path d="M216 42.5c5 .4 9 1.4 12 2.8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M11 44.5h7" stroke="#16c8bd" strokeWidth="2.6" strokeLinecap="round" />
                {/* Räder */}
                {[56, 192].map((cx, k) => (
                  <g key={cx} transform={`translate(${cx} 58)`}>
                    <circle r="14" fill="#0b0c0e" />
                    <circle r="10.5" fill="url(#dp-rim)" />
                    <g ref={(el) => { if (el) wheels.current[k] = el; }}>
                      {[0, 72, 144, 216, 288].map((a) => (
                        <path key={a} d="M-1.4 -2.5L-2.2 -9.6M1.4 -2.5L2.2 -9.6" stroke="#e9eaec" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${a})`} />
                      ))}
                    </g>
                    <circle r="2.6" fill="#16181c" stroke="#c9cbd0" strokeWidth="0.8" />
                  </g>
                ))}
              </svg>
            </div>
          </div>
          <nav aria-label="Schritte des Schadensprozesses" className="dp-stops">
            {steps.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={cn("dp-stop", i === active && "is-active", i < active && "is-done")}
                style={{ "--t": i / (n - 1) } as CSSProperties}
                onClick={() => goRef.current(i)}
                aria-current={i === active ? "step" : undefined}
              >
                <span className="dp-stop-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="dp-stop-t">{s.short}</span>
              </button>
            ))}
          </nav>
        </div>
        <p className="dp-close font-semiwide">
          Ihr Schaden. Unsere Verantwortung. <span className="text-signal">Alles aus einer Hand.</span>
        </p>
      </div>
    </section>
  );
}
