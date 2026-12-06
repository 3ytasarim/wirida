"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Animierter „Neuro-Noise“-Rauch als WebGL-Hintergrund (Look des 21st.dev-Bausteins „CTA Section
 * with Noise Shader“, shadcnui-blocks/cta-06) – eigener Fragment-Shader, keine Zusatzbibliothek.
 * Farben als rgba-Strings: back = Grund, mid = Hauptton des Rauchs, front = dichteste Adern.
 * Zeichnet nur, solange sichtbar (Viewport + nicht display:none).
 */
const VERT = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_scale;
uniform vec4 u_back;
uniform vec4 u_mid;
uniform vec4 u_front;
uniform float u_lo;
uniform float u_hi;
uniform float u_strength;

vec2 rot(vec2 p, float a) { float c = cos(a); float s = sin(a); return mat2(c, s, -s, c) * p; }

float neuro(vec2 uv, float t) {
  vec2 acc = vec2(0.0);
  vec2 res = vec2(0.0);
  float sc = 8.0;
  for (int j = 0; j < 15; j++) {
    uv = rot(uv, 1.0);
    acc = rot(acc, 1.0);
    vec2 layer = uv * sc + float(j) + acc - t;
    acc += sin(layer);
    res += (0.5 + 0.5 * cos(layer)) / sc;
    sc *= 1.2;
  }
  return res.x + res.y;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res - 0.5;
  uv.x *= u_res.x / u_res.y;
  uv *= u_scale;

  // Rohwert liegt etwa zwischen 0,5 und 1,1 (Median 0,7): nur die höchsten Werte werden zu Rauch,
  // der Rest bleibt Grund. u_lo/u_hi legen fest, wie viel Fläche der Rauch einnimmt.
  float n = neuro(uv, u_time);
  float body = smoothstep(u_lo, u_hi, n);
  float core = smoothstep(u_lo + 0.12, u_hi + 0.04, n);

  vec4 col = mix(u_back, u_mid, body);
  col = mix(col, u_front, core);
  col.a *= u_strength;
  gl_FragColor = vec4(col.rgb * col.a, col.a);
}
`;

function parseRgba(input: string): [number, number, number, number] {
  const m = input.match(/rgba?\(([^)]+)\)/);
  if (!m) return [0, 0, 0, 0];
  const p = m[1].split(",").map((v) => parseFloat(v.trim()));
  return [(p[0] ?? 0) / 255, (p[1] ?? 0) / 255, (p[2] ?? 0) / 255, p[3] ?? 1];
}

export interface NoiseSmokeProps {
  back?: string;
  mid?: string;
  front?: string;
  /** Geschwindigkeit der Bewegung (1 = normal) */
  speed?: number;
  /** Strukturgröße: kleiner = gröbere Adern */
  scale?: number;
  /** Ab welchem Rohwert (≈0,5–1,1) Rauch entsteht und wo er voll deckt: höher = weniger Fläche */
  lo?: number;
  hi?: number;
  /** Gesamtdeckkraft 0–1 */
  strength?: number;
  className?: string;
  style?: CSSProperties;
}

export function NoiseSmoke({
  back = "rgba(0,0,0,0)",
  mid = "rgba(255,255,255,0.5)",
  front = "rgba(255,255,255,0.9)",
  speed = 1,
  scale = 0.3,
  lo = 0.76,
  hi = 1.05,
  strength = 1,
  className = "",
  style,
}: NoiseSmokeProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      scale: gl.getUniformLocation(program, "u_scale"),
      back: gl.getUniformLocation(program, "u_back"),
      mid: gl.getUniformLocation(program, "u_mid"),
      front: gl.getUniformLocation(program, "u_front"),
      lo: gl.getUniformLocation(program, "u_lo"),
      hi: gl.getUniformLocation(program, "u_hi"),
      strength: gl.getUniformLocation(program, "u_strength"),
    };
    gl.uniform4f(u.back, ...parseRgba(back));
    gl.uniform4f(u.mid, ...parseRgba(mid));
    gl.uniform4f(u.front, ...parseRgba(front));
    gl.uniform1f(u.scale, scale);
    gl.uniform1f(u.lo, lo);
    gl.uniform1f(u.hi, hi);
    gl.uniform1f(u.strength, strength);
    gl.clearColor(0, 0, 0, 0);

    const resize = () => {
      // halbe Auflösung reicht für weichen Rauch und spart GPU-Zeit
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
      canvas.width = Math.max(2, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(2, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.res, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;
    let visible = true;
    const start = performance.now();
    const draw = (now: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.time, ((now - start) / 1000) * 0.35 * speed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now: number) => {
      if (visible && canvas.offsetParent !== null) draw(now);
      raf = requestAnimationFrame(loop);
    };
    draw(start + 1500);
    if (!reduce) raf = requestAnimationFrame(loop);

    // Nur zeichnen, solange der Abschnitt sichtbar ist
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [back, mid, front, speed, scale, lo, hi, strength]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} style={style} />;
}
