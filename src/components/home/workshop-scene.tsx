"use client";

/* „Alles aus einer Hand.“ – Werkstatt-Szene, vom Scrollen gesteuert.
   Alle Ebenen liegen einzeln in /public/werkstatt-szene (Halle, Limousine + Bühne, Transporter, Haube, Techniker A/B).
   Halle und Fahrzeuge sind stehende Bilder, nur Haube und Techniker laufen als Bildfolge auf dem Canvas.
   „halb“ und „aus“ sind dieselbe Halle mit einer Lampenreihe bzw. ohne Licht.
   Der Wandtext ist echtes HTML/SVG in der Perspektive der Rückwand. */

import { useEffect, useRef } from "react";
import { Logo } from "@/components/site/logo";

const DIR = "/werkstatt-szene/";
const V = "?v=3"; // bei neuen Renderdateien hochzählen

/** Ebene: Bildfolge auf Sprite-Blättern. Bild → [Blatt, x, y, b, h, Ziel-x, Ziel-y, Ziel-b, Ziel-h] */
type Layer = { files: string[]; frames: Record<string, number[]> };
type Manifest = { w: number; h: number; count: number; layers: Record<string, Layer> };

/** Ablauf der Strecke: erst geht das Licht an, dann kommt das Team. */
const LIGHT_1 = [0.06, 0.12];
const LIGHT_2 = [0.14, 0.21];
const TEAM = 0.19;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

export function WorkshopScene() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    const track = el?.closest<HTMLElement>(".wks");
    if (!el || !cv || !ctx || !track) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 1024px)");
    let man: Manifest | null = null;
    let sheets: Record<string, HTMLImageElement[]> = {};
    let keys: Record<string, number[]> = {};
    let raf = 0;
    let cur = -1;
    let last = 0;
    let drawn = "";
    let visible = false;
    let dead = false;

    /** Scrollposition → 0…1. Desktop: angeheftete Strecke, mobil: solange die Szene durchs Bild läuft. */
    const target = () => {
      if (reduced.matches) return 1;
      const vh = window.innerHeight;
      if (wide.matches) {
        const r = track.getBoundingClientRect();
        const run = r.height - vh;
        return clamp((-r.top + vh * 0.12) / (run * 0.9 + vh * 0.12));
      }
      const r = el.getBoundingClientRect();
      const from = vh - r.height * 0.75; // Szene zu drei Vierteln sichtbar
      const to = Math.min(vh * 0.14, from - 160);
      return clamp((from - r.top) / (from - to));
    };

    const light = (p: number) => {
      el.style.setProperty("--aus", (1 - clamp((p - LIGHT_1[0]) / (LIGHT_1[1] - LIGHT_1[0]))).toFixed(3));
      el.style.setProperty("--halb", (1 - clamp((p - LIGHT_2[0]) / (LIGHT_2[1] - LIGHT_2[0]))).toFixed(3));
    };

    const draw = (p: number) => {
      light(p);
      if (!man) return;
      const f = Math.round(clamp((p - TEAM) / (1 - TEAM)) * (man.count - 1));
      const pick: string[] = [];
      for (const name of Object.keys(man.layers)) {
        const list = keys[name];
        let k = -1;
        for (const q of list) {
          if (q > f) break;
          k = q;
        }
        pick.push(`${name}:${k}`);
      }
      const id = pick.join("|");
      if (id === drawn) return;
      drawn = id;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const s = cv.width / man.w;
      for (const part of pick) {
        const [name, k] = part.split(":");
        const q = man.layers[name].frames[k];
        if (!q) continue;
        ctx.drawImage(sheets[name][q[0]], q[1], q[2], q[3], q[4], q[5] * s, q[6] * s, q[7] * s, q[8] * s);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(now - last, 250) : 16;
      last = now;
      const t = target();
      if (cur < 0 || reduced.matches) cur = t;
      cur += (t - cur) * (1 - Math.exp(-dt / 90)); // weich, aber unabhängig von der Bildrate
      if (Math.abs(t - cur) < 0.0015) cur = t;
      draw(cur);
      if (cur !== t && visible) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const load = async () => {
      const px = el.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      const tag = px > 1100 ? "l" : "s";
      const m: Manifest = await fetch(`${DIR}szene-${tag}.json${V}`).then((r) => r.json());
      const got: typeof sheets = {};
      await Promise.all(
        Object.entries(m.layers).map(async ([name, layer]) => {
          got[name] = await Promise.all(
            layer.files.map(async (f) => {
              const im = new Image();
              im.src = `${DIR}${f}${V}`;
              await im.decode();
              return im;
            }),
          );
        }),
      );
      if (dead) return;
      cv.width = tag === "l" ? 1440 : 960;
      cv.height = tag === "l" ? 1000 : 667;
      sheets = got;
      keys = Object.fromEntries(Object.entries(m.layers).map(([n, l]) => [n, Object.keys(l.frames).map(Number).sort((a, b) => a - b)]));
      man = m;
      kick();
    };

    // Erst laden, wenn der Abschnitt in die Nähe kommt
    const near = new IntersectionObserver(
      (e) => {
        if (!e.some((x) => x.isIntersecting)) return;
        near.disconnect();
        load().catch(() => {}); // ohne Bildfolge bleibt die stehende Werkstatt sichtbar
      },
      { rootMargin: "120% 0px" },
    );
    near.observe(el);
    const seen = new IntersectionObserver((e) => {
      visible = e[e.length - 1].isIntersecting;
      kick();
    });
    seen.observe(el);

    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", kick);
    reduced.addEventListener("change", kick);
    return () => {
      dead = true;
      near.disconnect();
      seen.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", kick);
      removeEventListener("resize", kick);
      reduced.removeEventListener("change", kick);
    };
  }, []);

  return (
    <div
      ref={root}
      className="wks-scene"
      data-cta-free
      role="img"
      aria-label="Werkstatt von WIRIDA: Ein Techniker arbeitet am Rad einer Limousine auf der Hebebühne, ein zweiter prüft einen Transporter mit geöffneter Motorhaube am Diagnosetablet."
    >
      {["werkstatt", "limousine", "transporter", "halb", "aus"].map((n) => (
        // Transparente Ebenen in fester Größe – next/image brächte hier nichts
        // eslint-disable-next-line @next/next/no-img-element
        <img key={n} className={`wks-${n}`} src={`${DIR}${n}-l.webp${V}`} srcSet={`${DIR}${n}-s.webp${V} 960w, ${DIR}${n}-l.webp${V} 1440w`} sizes="(min-width: 1024px) 62vw, 100vw" width={1440} height={1000} alt="" loading={n === "aus" ? "eager" : "lazy"} decoding="async" />
      ))}
      <canvas ref={canvas} width={1440} height={1000} />
      <div className="wks-wall" aria-hidden>
        <Logo className="wks-logo" title="" />
        <span>Alles aus einer Hand.</span>
      </div>
    </div>
  );
}
