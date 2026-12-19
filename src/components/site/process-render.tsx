"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** 3D-Symbol passend zum Schritt-Titel (Titel kommen aus dem Panel-Text, daher per Stichwort).
 *  Quelle: Microsoft Fluent Emoji 3D (MIT-Lizenz), als WebP unter /images/icons3d. */
const ICONS: [RegExp, string][] = [
  [/meld/i, "phone"],
  [/aufnahme|dokument/i, "camera"],
  [/begutacht|prüf|diagnos/i, "magnifier"],
  [/bewert|kalkul|angebot/i, "clipboard"],
  [/abstimm|bespr|termin/i, "handshake"],
  [/qualit|kontroll/i, "check"],
  [/repar|instand|lackier/i, "wrench"],
  [/übergab|übergeb|abhol/i, "key"],
];
const iconFor = (t: string) => `/images/icons3d/${ICONS.find(([re]) => re.test(t))?.[1] ?? "car"}.webp`;

type Pt = { x: number; y: number };
type Layout = { w: number; h: number; vertical: boolean; pts: Pt[]; chips: Pt[]; d: string; segs: string[]; start: Pt };

const SPEED = 240; // px/s
const DWELL = 1100; // ms Halt je Station
const RED = 1700; // ms Warten an der Ampel
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function buildLayout(w: number, n: number): Layout {
  const vertical = w < 760;
  const pts: Pt[] = []; // Haltepunkte auf der Straße
  const chips: Pt[] = []; // Stationen daneben (oben/unten bzw. rechts)
  let h: number, start: Pt, end: Pt;
  if (vertical) {
    const gap = 108;
    for (let i = 0; i < n; i++) {
      pts.push({ x: i % 2 ? 40 : 22, y: 52 + i * gap });
      chips.push({ x: 104, y: 52 + i * gap });
    }
    h = pts[n - 1].y + 60;
    start = { x: pts[0].x, y: 0 };
    end = { x: pts[n - 1].x, y: h };
  } else {
    const top = 150, bot = 226, off = 62;
    for (let i = 0; i < n; i++) {
      const x = (w * (i + 0.5)) / n;
      pts.push({ x, y: i % 2 ? bot : top });
      chips.push({ x, y: i % 2 ? bot + off : top - off });
    }
    h = bot + off + 100;
    start = { x: 0, y: pts[0].y };
    end = { x: w, y: pts[n - 1].y };
  }
  const all = [start, ...pts, end];
  const segs: string[] = [];
  for (let i = 0; i < all.length - 1; i++) {
    const a = all[i], b = all[i + 1];
    segs.push(
      vertical
        ? `C ${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`
        : `C ${(a.x + b.x) / 2} ${a.y} ${(a.x + b.x) / 2} ${b.y} ${b.x} ${b.y}`,
    );
  }
  return { w, h, vertical, pts, chips, segs, start, d: `M ${start.x} ${start.y} ${segs.join(" ")}` };
}

/**
 * Ablauf als Straße: Stationen abwechselnd oben/unten (mobil links/rechts), dazwischen eine
 * geschwungene Fahrbahn. Beim Einscrollen zeichnet sich die Straße, die Stationen erscheinen,
 * dann fährt ein Fahrzeug von Station zu Station, hält kurz und markiert sie (Türkis-Spur).
 * Ohne JS: einfache Liste. Bei prefers-reduced-motion: Straße und Stationen ohne Fahrt.
 */
export function ProcessRender({ steps, className }: { steps: string[]; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const roadRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const [w, setW] = useState(0);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState(-1);
  const [lights, setLights] = useState<{ x: number; y: number; ang: number }[]>([]);
  const lightRefs = useRef<(SVGGElement | null)[]>([]);
  const n = steps.length;
  const L = useMemo(() => (w ? buildLayout(w, n) : null), [w, n]);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Fahrt entlang der Straße
  useEffect(() => {
    const road = roadRef.current, trail = trailRef.current, car = carRef.current;
    if (!L || !inView || !road || !trail || !car) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const total = road.getTotalLength();
    // Länge bis zu jeder Station (Teilpfade messen)
    const tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
    road.parentNode!.appendChild(tmp);
    const at: number[] = [];
    for (let k = 0; k < n; k++) {
      tmp.setAttribute("d", `M ${L.start.x} ${L.start.y} ${L.segs.slice(0, k + 1).join(" ")}`);
      at.push(tmp.getTotalLength());
    }
    tmp.remove();
    // Ampeln in jeder zweiten Lücke zwischen zwei Stationen (Haltelinie kurz davor)
    const lightAt: number[] = [];
    for (let k = 1; k < n - 1; k += 2) lightAt.push((at[k] + at[k + 1]) / 2);
    const lp = lightAt.map((l) => {
      const p = road.getPointAtLength(l), a = road.getPointAtLength(l + 2), b = road.getPointAtLength(l - 2);
      return { x: p.x, y: p.y, ang: (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI };
    });
    setLights(lp);
    // Fahrplan: fahren → halten (Station) / warten (Ampel rot→grün) → … → ausrollen
    type Leg = { from: number; to: number; dur: number; stop?: number; light?: number };
    const plan: Leg[] = [];
    let pos = 0;
    const drive = (to: number) => { plan.push({ from: pos, to, dur: Math.max(650, ((to - pos) / SPEED) * 1000) }); pos = to; };
    at.forEach((l, k) => {
      const li = lightAt.findIndex((x) => x < l && x > pos);
      if (li >= 0) {
        drive(lightAt[li] - 20);
        plan.push({ from: pos, to: pos, dur: RED, light: li });
      }
      drive(l);
      plan.push({ from: l, to: l, dur: DWELL, stop: k });
    });
    plan.push({ from: pos, to: total, dur: Math.max(700, ((total - pos) / SPEED) * 1000) });
    const cycle = plan.reduce((s, p) => s + p.dur, 0) + 900;
    const delay = 1500; // Straße zeichnet sich zuerst
    let raf = 0, last = -2;
    const t0 = performance.now() + delay;
    trail.style.strokeDasharray = `0 ${total}`;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now < t0) return;
      let t = (now - t0) % cycle;
      let l = total, stop = n - 1, done = true, waiting = -1, waitT = 0;
      for (const p of plan) {
        if (t < p.dur) {
          l = p.from + (p.to - p.from) * easeInOut(t / p.dur);
          stop = p.stop ?? at.findLastIndex((a) => a <= l + 0.5);
          if (p.light !== undefined) { waiting = p.light; waitT = t / p.dur; }
          done = false;
          break;
        }
        t -= p.dur;
      }
      // Ampelphasen: rot, solange das Auto davor steht/anrollt; kurz gelb; grün nach dem Losfahren
      lightAt.forEach((la, k) => {
        const g = lightRefs.current[k];
        if (!g) return;
        const st = done ? "red" : waiting === k ? (waitT < 0.62 ? "red" : waitT < 0.8 ? "amber" : "green") : l > la - 19.5 ? "green" : "red";
        if (g.dataset.s !== st) g.dataset.s = st;
      });
      const pt = road.getPointAtLength(l);
      const ahead = road.getPointAtLength(Math.min(total, l + 2));
      const behind = road.getPointAtLength(Math.max(0, l - 2));
      const ang = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      car.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${ang}) scale(${L.vertical ? 0.95 : 1.2})`);
      car.style.opacity = done ? "0" : "1";
      trail.style.strokeDasharray = `${done ? 0 : l} ${total}`;
      if (stop !== last) { last = stop; setActive(stop); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [L, inView, n]);

  return (
    <div ref={wrap} className={cn("pr", inView && "is-in", L && "is-laid", L?.vertical && "is-v", className)} style={L ? { height: L.h } : undefined}>
      {L && (
        <svg aria-hidden className="pr-svg" width={L.w} height={L.h} viewBox={`0 0 ${L.w} ${L.h}`}>
          <defs>
            <linearGradient id="pr-beam" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="pr-road-edge" d={L.d} pathLength={1} />
          <path ref={roadRef} className="pr-road" d={L.d} pathLength={1} />
          <path className="pr-road-mid" d={L.d} />
          <path ref={trailRef} className="pr-trail" d={L.d} />
          {L.pts.map((p, i) => {
            const c = L.chips[i];
            const half = L.vertical ? 26 : 32; // halbe Kachelgröße
            const x2 = L.vertical ? c.x - half : c.x;
            const y2 = L.vertical ? c.y : c.y + (c.y < p.y ? half : -half);
            return <line key={i} className={cn("pr-stem", active === i && "is-active", active > i && "is-done")} style={{ "--i": i } as CSSProperties} x1={p.x} y1={p.y} x2={x2} y2={y2} />;
          })}
          {lights.map((lt, k) => (
            <g key={k} ref={(el) => { lightRefs.current[k] = el; }} className="pr-light" data-s="red" transform={`translate(${lt.x} ${lt.y}) rotate(${lt.ang})`}>
              {/* Haltelinie quer über die Fahrbahn */}
              <rect x="-21.5" y="-10" width="2.5" height="20" fill="#fff" opacity="0.55" />
              {/* Mast + Gehäuse neben der Fahrbahn, aufrecht */}
              <g transform={`translate(-20 -14) rotate(${-lt.ang})`}>
                <line x1="0" y1="0" x2="0" y2="-14" stroke="#4b4d52" strokeWidth="2" />
                <rect x="-6.5" y="-50" width="13" height="37" rx="3.5" fill="#16181c" stroke="#3a3d43" strokeWidth="1" />
                <circle className="pr-l-red" cx="0" cy="-42" r="3.6" />
                <circle className="pr-l-amber" cx="0" cy="-31.5" r="3.6" />
                <circle className="pr-l-green" cx="0" cy="-21" r="3.6" />
              </g>
            </g>
          ))}
          <g ref={carRef} className="pr-car" style={{ opacity: 0 }}>
            <polygon points="22,-6 62,-17 62,17 22,6" fill="url(#pr-beam)" />
            <ellipse cx="0" cy="1.5" rx="24" ry="12" fill="#000" opacity="0.45" />
            <rect x="-23" y="-10.5" width="46" height="21" rx="8" fill="#d6d8dc" />
            <rect x="-23" y="-10.5" width="46" height="21" rx="8" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.75" />
            <rect x="-8" y="-7.5" width="19" height="15" rx="4" fill="#111316" />
            <rect x="7" y="-6.5" width="4" height="13" rx="1.5" fill="#2a2d33" />
            <rect x="19" y="-8.5" width="3" height="4.5" rx="1.2" fill="#fff" />
            <rect x="19" y="4" width="3" height="4.5" rx="1.2" fill="#fff" />
            <rect x="-23" y="-8.5" width="2.5" height="4.5" rx="1" fill="#16c8bd" />
            <rect x="-23" y="4" width="2.5" height="4.5" rx="1" fill="#16c8bd" />
            <rect x="3" y="-12.5" width="4" height="2.5" rx="1" fill="#b9bcc2" />
            <rect x="3" y="10" width="4" height="2.5" rx="1" fill="#b9bcc2" />
          </g>
        </svg>
      )}
      <ol className="pr-list">
        {steps.map((s, i) => {
          const p = L?.chips[i];
          const side = L ? (L.vertical ? "is-side" : i % 2 ? "is-bot" : "is-top") : "";
          return (
            <li
              key={i}
              className={cn("pr-stop", side, active === i && "is-active", active > i && "is-done")}
              style={{ "--i": i, ...(p ? { left: p.x, top: p.y } : {}) } as CSSProperties}
            >
              <span aria-hidden className="pr-chip">
                {/* eslint-disable-next-line @next/next/no-img-element -- kleine statische WebP-Symbole */}
                <img src={iconFor(s)} alt="" width={80} height={80} className="pr-icon" loading="lazy" decoding="async" />
              </span>
              <span className="pr-text">
                <span aria-hidden className="pr-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="pr-title">{s}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
