"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * 3D-Drahtgitter (adaptiert von 21st.dev „3D Topology Mesh“): ein Federnetz,
 * das langsam zwischen Felge (Zylinder), Welle, Helix und Möbiusband morpht.
 * Der Zeiger lässt Knoten in der Nähe aufleuchten. Rein dekorativ: transparent
 * über dem Sektionshintergrund, pausiert außerhalb des Bildschirms,
 * bei „Bewegung reduzieren“ ein ruhendes Standbild.
 */
type Mode = "CYLINDER" | "WAVE" | "HELIX" | "MOBIUS";
const ORDER: Mode[] = ["CYLINDER", "WAVE", "HELIX", "MOBIUS"];
const COLS = 40;
const ROWS = 16;
const N = COLS * ROWS;
const FOV = 800;
const CAM = 600;

type Node = { col: number; row: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; ex: number };

export function TopologyMesh({ className, interval = 7000 }: { className?: string; interval?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const nodes: Node[] = Array.from({ length: N }, (_, i) => ({
      col: i % COLS,
      row: Math.floor(i / COLS),
      x: (Math.random() - 0.5) * 400,
      y: (Math.random() - 0.5) * 400,
      z: (Math.random() - 0.5) * 400,
      vx: 0,
      vy: 0,
      vz: 0,
      ex: 0,
    }));
    let w = 0;
    let h = 0;
    let mode: Mode = "CYLINDER";
    let modeAt = performance.now();
    let time = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    const ptr = { x: -2000, y: -2000, tx: -2000, ty: -2000 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const target = (n: Node, R: number) => {
      const u = (n.col / COLS) * Math.PI * 2;
      const v = (n.row / (ROWS - 1)) * 2 - 1;
      if (mode === "MOBIUS") {
        const k = v * R * 0.4;
        return [(R + k * Math.cos(u / 2)) * Math.cos(u), k * Math.sin(u / 2), (R + k * Math.cos(u / 2)) * Math.sin(u)];
      }
      if (mode === "WAVE") {
        const sp = Math.min(w, h) * 0.035;
        return [(n.col - (COLS - 1) / 2) * sp, Math.sin(n.col * 0.3 + time * 3) * 35 + Math.cos(n.row * 0.3 + time * 2) * 35, (n.row - (ROWS - 1) / 2) * sp];
      }
      if (mode === "HELIX") {
        const a = u * 2 + v * Math.PI * 2;
        return [R * 0.6 * Math.cos(a), v * R * 1.5, R * 0.6 * Math.sin(a)];
      }
      return [R * 0.7 * Math.cos(u), v * R * 0.55, R * 0.7 * Math.sin(u)]; // flacher Zylinder ≈ Felge
    };

    const project = (n: Node) => {
      const s = FOV / (CAM + n.z);
      return [w / 2 + n.x * s, h / 2 + n.y * s, s] as const;
    };

    const draw = (dt: number) => {
      time += dt * 0.4;
      if (!reduced && performance.now() - modeAt > interval) {
        mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
        modeAt = performance.now();
      }
      ptr.x += (ptr.tx - ptr.x) * 0.08;
      ptr.y += (ptr.ty - ptr.y) * 0.08;
      const R = Math.min(w, h) * 0.3;
      const cT = Math.cos(time);
      const sT = Math.sin(time);
      const cT2 = Math.cos(time * 0.7);
      const sT2 = Math.sin(time * 0.7);

      for (const n of nodes) {
        const [tx, ty, tz] = target(n, R);
        const rx = tx * cT - tz * sT;
        let rz = tx * sT + tz * cT;
        const ry = ty * cT2 - rz * sT2;
        rz = ty * sT2 + rz * cT2;
        n.vx = (n.vx + (rx - n.x) * 0.04) * 0.85;
        n.vy = (n.vy + (ry - n.y) * 0.04) * 0.85;
        n.vz = (n.vz + (rz - n.z) * 0.04) * 0.85;
        n.x += n.vx;
        n.y += n.vy;
        n.z += n.vz;
        const [px, py] = project(n);
        const d = Math.hypot(px - ptr.x, py - ptr.y);
        if (d < 180) {
          const r = 1 - d / 180;
          n.ex = Math.max(n.ex, r * r * (3 - 2 * r));
        }
        n.ex *= 0.92;
      }

      ctx.clearRect(0, 0, w, h);
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const n = nodes[row * COLS + col];
          const [px, py, s] = project(n);
          const depth = Math.max(0, Math.min(1, 1 - (n.z + 300) / 600));
          ctx.strokeStyle = n.ex > 0.05 ? `rgba(236,237,240,${Math.min(1, depth + n.ex)})` : `rgba(201,203,208,${depth * 0.22})`;
          ctx.lineWidth = n.ex > 0.05 ? 1 + n.ex * 1.5 : 1;
          let right = -1;
          if (col < COLS - 1) right = row * COLS + col + 1;
          else if (mode === "CYLINDER") right = row * COLS;
          else if (mode === "MOBIUS") right = (ROWS - 1 - row) * COLS;
          ctx.beginPath();
          if (right >= 0) {
            const [qx, qy] = project(nodes[right]);
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
          }
          if (row < ROWS - 1) {
            const [qx, qy] = project(nodes[(row + 1) * COLS + col]);
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
          }
          ctx.stroke();
          if (n.ex > 0.1) {
            ctx.fillStyle = `rgba(255,255,255,${n.ex})`;
            ctx.beginPath();
            ctx.arc(px, py, (1 + n.ex * 2.5) * s, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const loop = (ts: number) => {
      const dt = Math.min(0.1, last ? (ts - last) / 1000 : 0.016);
      last = ts;
      if (w) draw(dt);
      raf = visible && !reduced ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    if (reduced) {
      // Netz sofort in Form bringen und einmal zeichnen.
      for (let i = 0; i < 160; i++) draw(0);
    }
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduced) start();
    });
    io.observe(canvas);
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.tx = e.clientX - r.left;
      ptr.ty = e.clientY - r.top;
    };
    const out = () => {
      ptr.tx = -2000;
      ptr.ty = -2000;
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", out);
    };
  }, [interval]);

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)} />;
}
