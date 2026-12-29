"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import type * as T from "three";
import { cn } from "@/lib/cn";

/*
 * Echtzeit-3D-Telefon (three.js, komplett aus Geometrie gebaut – keine Modelldatei) mit den
 * echten Bildschirmen der WIRIDA-App. Das Gerät steht fest, leicht zum Text gedreht; bewegt wird nur,
 * was auf und vor dem Display passiert: Die App schiebt wie auf dem iPhone weiter, wichtige Stellen
 * pulsieren und eine Karte löst sich aus dem Bildschirm. Rendert nur, wenn sichtbar.
 * Ohne WebGL (und bis alles geladen ist) steht das vorgerenderte Bild.
 */

export type AppScreen = {
  src: string;
  card: string;
  /** Mitte der Karte auf dem Bildschirm, 0 = oben, 1 = unten */
  cardY: number;
  /** Karte liegt genau dort im Bildschirm: der Platz wird beim Herauslösen abgedunkelt */
  lift?: boolean;
  /** Knopf, der vor dem Weiterschalten angetippt wird (0…1, von links oben) */
  tap?: [number, number];
  /** Stellen, die auf dem Bildschirm pulsieren (0…1, von links oben) */
  pulse?: [number, number][];
};

const BODY = { w: 7.15, h: 15, d: 0.82, r: 1.18 };
const SCREEN = { w: 6.76, h: 14.62, r: 1.0 };
const CARD_W = SCREEN.w * (353 / 393);
const SLIDE = 0.85;
const YAW = -0.46; // zum Text links gedreht
const PITCH = 0.05;

export function AppPhone3D({ screens, active, onTap, onReady, className }: { screens: AppScreen[]; active: number; onTap: RefObject<(() => void) | null>; onReady?: () => void; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(active);
  const [ready, setReady] = useState(false);
  const readyCb = useRef(onReady);

  useEffect(() => {
    target.current = active;
    readyCb.current = onReady;
  }, [active, onReady]);

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let disposed = false;
    let started = false;
    let cleanup = () => {};

    const start = async () => {
      const [THREE, { RoundedBoxGeometry }] = await Promise.all([import("three"), import("three/examples/jsm/geometries/RoundedBoxGeometry.js")]);
      if (disposed) return;
      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
      } catch {
        return;
      }
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;

      const loader = new THREE.TextureLoader();
      const load = async (src: string) => {
        const t = await loader.loadAsync(src);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        return t;
      };
      let shots: T.Texture[], cards: T.Texture[];
      try {
        [shots, cards] = await Promise.all([Promise.all(screens.map((s) => load(s.src))), Promise.all(screens.map((s) => load(s.card)))]);
      } catch {
        renderer.dispose();
        return;
      }
      if (disposed) {
        renderer.dispose();
        return;
      }

      const aspect = (t: T.Texture) => {
        const { width, height } = t.image as HTMLImageElement;
        return height / width;
      };
      const scene = new THREE.Scene();

      // Studio: schwarze Umgebung mit schmalen Softboxen – ergibt klare Lichtkanten auf Metall und Glas
      const studio = new THREE.Scene();
      const box = (color: number, power: number, w: number, h: number, x: number, y: number, z: number) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        studio.add(m);
      };
      studio.background = new THREE.Color(0x07090a);
      box(0xffffff, 12, 5, 16, -10, 1, 1);
      box(0xffffff, 8, 3, 14, 10, 1, 4);
      box(0x16c8bd, 8, 4, 14, 8, 0, -7);
      box(0xffffff, 2.2, 1.6, 14, -3.4, 5, 10);
      box(0xffffff, 5, 12, 3, 0, 10, 2);
      box(0xffffff, 3, 5, 9, -5, 3, -9);
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(studio, 0.02);
      scene.environment = env.texture;

      const shape = (w: number, h: number, r: number) => {
        const s = new THREE.Shape();
        const x = w / 2, y = h / 2, k = r * 0.42; // k < 0.4477: etwas weichere Ecken als ein Kreisbogen
        s.moveTo(-x + r, -y);
        s.lineTo(x - r, -y).bezierCurveTo(x - k, -y, x, -y + k, x, -y + r);
        s.lineTo(x, y - r).bezierCurveTo(x, y - k, x - k, y, x - r, y);
        s.lineTo(-x + r, y).bezierCurveTo(-x + k, y, -x, y - k, -x, y - r);
        s.lineTo(-x, -y + r).bezierCurveTo(-x, -y + k, -x + k, -y, -x + r, -y);
        return s;
      };
      const flat = (w: number, h: number, r: number) => {
        const g = new THREE.ShapeGeometry(shape(w, h, r), 24);
        const p = g.attributes.position, uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
        return g;
      };

      const phone = new THREE.Group();
      scene.add(phone);
      const add = (g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, parent: T.Object3D = phone) => {
        const o = new THREE.Mesh(g, m);
        o.position.set(x, y, z);
        parent.add(o);
        return o;
      };

      // Gehäuse
      const B = 0.13;
      const titan = new THREE.MeshPhysicalMaterial({ color: 0x9a9da1, metalness: 1, roughness: 0.3 });
      const bodyGeo = new THREE.ExtrudeGeometry(shape(BODY.w - B * 2, BODY.h - B * 2, BODY.r - B), { depth: BODY.d - B * 2, bevelSize: B, bevelThickness: B, bevelSegments: 6, curveSegments: 24 });
      bodyGeo.translate(0, 0, -(BODY.d - B * 2) / 2);
      add(bodyGeo, titan);
      const Z = BODY.d / 2;
      const button = (x: number, y: number, h: number) => add(new RoundedBoxGeometry(0.16, h, 0.3, 4, 0.07), titan, x, y);
      button(BODY.w / 2 + 0.02, 2.5, 1.9);
      button(-BODY.w / 2 - 0.02, 4.6, 0.62);
      button(-BODY.w / 2 - 0.02, 3.2, 1.15);
      button(-BODY.w / 2 - 0.02, 1.7, 1.15);

      // Vorderseite: schwarzes Glas, Display, Kamera-Insel, Glanz
      add(flat(BODY.w - 0.14, BODY.h - 0.14, BODY.r - 0.07), new THREE.MeshBasicMaterial({ color: 0x020203 }), 0, 0, Z + 0.004);
      const u = {
        a: { value: shots[target.current] },
        b: { value: shots[target.current] },
        t: { value: 0 },
        p0: { value: new THREE.Vector2(-9, -9) },
        p1: { value: new THREE.Vector2(-9, -9) },
        beat: { value: 0 },
        tap: { value: new THREE.Vector3(0.5, 0.5, 0) },
        ratio: { value: SCREEN.h / SCREEN.w },
        slot: { value: new THREE.Vector3(0.5, 0.05, 0) }, // Mitte y, halbe Höhe, Deckkraft
      };
      const display = new THREE.ShaderMaterial({
        uniforms: u,
        toneMapped: false,
        vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        // a schiebt sich langsam weg und dunkelt ab, b fährt von rechts darüber
        fragmentShader: `
          uniform sampler2D a, b; uniform float t, beat, ratio; uniform vec2 p0, p1; uniform vec3 tap, slot; varying vec2 v;
          float halo(vec2 p){
            float r = length((v - p) * vec2(1.0, ratio)), R = 0.035 + 0.085 * beat;
            return smoothstep(0.009, 0.0, abs(r - R)) * (1.0 - beat);
          }
          void main(){
            vec2 pa = vec2(v.x + t * 0.3, v.y), pb = vec2(v.x - 1.0 + t, v.y);
            vec4 ca = texture2D(a, clamp(pa, 0.0, 1.0)), cb = texture2D(b, clamp(pb, 0.0, 1.0));
            vec3 c = pb.x >= 0.0 && t > 0.0 ? cb.rgb : ca.rgb * (1.0 - 0.55 * t);
            vec2 q = abs(vec2(v.x - 0.5, (v.y - slot.x) * ratio)) - vec2(0.449, slot.y * ratio) + 0.04;
            float e = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.04;
            c = mix(c, vec3(0.0022, 0.003, 0.0033), smoothstep(0.006, -0.002, e) * slot.z);
            vec2 d = (v - tap.xy) * vec2(1.0, ratio);
            float r = length(d), R = tap.z * 0.2;
            float ring = smoothstep(R, R - 0.012, r) * (1.0 - tap.z) * step(0.001, tap.z);
            c = mix(c, vec3(0.008, 0.58, 0.51), ring * 0.75);
            c = mix(c, vec3(0.008, 0.58, 0.51), min(1.0, halo(p0) + halo(p1)));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      });
      add(flat(SCREEN.w, SCREEN.h, SCREEN.r), display, 0, 0, Z + 0.01);
      add(flat(2.12, 0.62, 0.31), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, SCREEN.h / 2 - 0.52, Z + 0.016);
      add(new THREE.CircleGeometry(0.13, 32), new THREE.MeshPhysicalMaterial({ color: 0x0a1026, roughness: 0.1, clearcoat: 1 }), 0.72, SCREEN.h / 2 - 0.52, Z + 0.02);
      // Karten, die sich aus dem Display lösen
      const cardMeshes = cards.map((map, i) => {
        const h = CARD_W * aspect(map);
        const g = new THREE.Group();
        const m = new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, opacity: 0, depthWrite: false });
        add(new THREE.PlaneGeometry(CARD_W, h), m, 0, 0, 0.02, g);
        const glow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false });
        for (let n = 1; n <= 5; n++) add(flat(CARD_W + n * 0.16, h + n * 0.16, 0.32 + n * 0.08), glow, 0.05, -0.16, -0.03 - n * 0.01, g);
        g.visible = false;
        phone.add(g);
        return { g, m, h, glow, y0: SCREEN.h * (0.5 - screens[i].cardY), };
      });

      const cam = new THREE.PerspectiveCamera(26, 1, 1, 200);
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        // Telefon samt ausgefahrener Karte muss in Höhe und Breite passen
        const tan = Math.tan((cam.fov * Math.PI) / 360);
        cam.position.z = Math.max(17.6 / 2 / tan, 11.4 / 2 / tan / cam.aspect) + 1;
        cam.updateProjectionMatrix();
        wake();
      };

      const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
      const damp = (from: number, to: number, k: number, dt: number) => to + (from - to) * Math.exp(-k * dt);
      let shown = target.current, slide = -1, tapT = -1, cardT = 0, cardOld = -1, age = 0;
      phone.rotation.set(PITCH, YAW, 0);
      let raf = 0, last = 0, visible = false;

      const setPulse = () => {
        [u.p0, u.p1].forEach((p, i) => {
          const at = screens[shown].pulse?.[i];
          p.value.set(at ? at[0] : -9, at ? 1 - at[1] : -9);
        });
      };
      if (!reduced) setPulse();

      onTap.current = () => {
        const s = screens[shown].tap;
        if (!s || reduced) return;
        u.tap.value.set(s[0], 1 - s[1], 0);
        tapT = 0;
        wake();
      };

      const frame = (now: number) => {
        raf = 0;
        if (disposed || !visible || document.hidden) return;
        const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
        last = now;
        age += dt;

        if (slide < 0 && target.current !== shown) {
          u.a.value = shots[shown];
          u.b.value = shots[target.current];
          cardOld = shown;
          shown = target.current;
          slide = reduced ? 1 : 0;
          cardT = 0;
          u.p0.value.set(-9, -9);
          u.p1.value.set(-9, -9);
        }
        if (slide >= 0) {
          slide += dt / SLIDE;
          u.t.value = ease(slide);
          if (slide >= 1) {
            u.a.value = shots[shown];
            u.t.value = 0;
            slide = -1;
            age = 0;
            if (!reduced) setPulse();
          }
        }
        if (tapT >= 0) {
          tapT += dt / 0.6;
          u.tap.value.z = tapT >= 1 ? 0 : ease(tapT * 0.8);
          if (tapT >= 1) tapT = -1;
        }
        u.beat.value = (age % 1.8) / 1.8;

        // Karten
        cardT = reduced ? 1 : Math.min(1, cardT + dt / 1.1);
        cardMeshes.forEach((c, i) => {
          let k = 0;
          if (i === shown) k = ease((cardT - 0.35) / 0.65);
          else if (i === cardOld) k = slide < 0 ? 0 : 1 - ease(slide * 1.6);
          c.m.opacity = damp(c.m.opacity, k, reduced ? 1e3 : 16, dt);
          c.glow.opacity = c.m.opacity * k * 0.12;
          if (i === shown && slide < 0) u.slot.value.set(1 - screens[i].cardY, (c.h / SCREEN.h) * 0.5 + 0.002, screens[i].lift ? c.m.opacity * Math.min(1, k * 6) * 0.94 : 0);
          else if (slide >= 0) u.slot.value.z = 0;
          c.g.visible = c.m.opacity > 0.01;
          c.g.position.set(2.15 * k, c.y0 - 0.25 * k + (reduced ? 0 : Math.sin(now * 0.0012) * 0.07 * k), Z + 0.03 + 2.1 * k);
          c.g.rotation.y = -0.1 * k;
          c.g.scale.setScalar(1 + 0.02 * k);
        });

        renderer.render(scene, cam);
        if (!reduced || slide >= 0) wake();
      };
      function wake() {
        if (!raf && visible) raf = requestAnimationFrame(frame);
      }

      const poke = window.setInterval(() => reduced && wake(), 250); // bei reduzierter Bewegung nur auf Wechsel prüfen
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      const seen = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        last = 0;
        wake();
      }, { threshold: 0.05 });
      seen.observe(el);
      const vis = () => {
        last = 0;
        wake();
      };
      document.addEventListener("visibilitychange", vis);
      setReady(true);
      readyCb.current?.();

      cleanup = () => {
        cancelAnimationFrame(raf);
        clearInterval(poke);
        ro.disconnect();
        seen.disconnect();
        onTap.current = null;
        document.removeEventListener("visibilitychange", vis);
        for (const s of [scene, studio])
          s.traverse((o) => {
            const m = o as T.Mesh;
            if (!m.isMesh) return;
            m.geometry.dispose();
            (m.material as T.Material).dispose();
          });
        [...shots, ...cards].forEach((t) => t.dispose());
        env.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        near.disconnect();
        void start();
      },
      { rootMargin: "500px 0px" },
    );
    near.observe(el);
    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, [screens, onTap]);

  return (
    <div ref={host} className={cn("app-3d", ready && "is-ready", className)} aria-hidden>
      <Image src="/images/app/telefon.webp" alt="" width={900} height={1000} sizes="(min-width: 1024px) 42vw, 92vw" className="app-3d-still" />
      <canvas ref={canvas} />
    </div>
  );
}
