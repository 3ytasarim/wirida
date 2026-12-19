"use client";

import { useEffect, useRef, type RefObject } from "react";
import type * as T from "three";
import { cn } from "@/lib/cn";

/*
 * Echtzeit-3D-Fahrzeug in Seitenansicht für die Schadensprozess-Fahrbahn (three.js).
 * Gleiches Modell und gleiche Materialrollen wie der Fahrzeug-Simulator der Leistungsseiten.
 * Fortschritt (0…1) kommt von außen über progress.current; das Fahrzeug fährt die Fahrbahn
 * entlang, Räder drehen passend zur Strecke. Erster Auftritt: Konstruktionsgitter → Lack
 * (Render-Naht von hinten nach vorn), danach gehen die Scheinwerfer an.
 * Rendert nur, wenn sichtbar und sich etwas ändert. onReady meldet, dass 3D steht.
 */

const MODEL = "/models/mercedes-e63.glb";
const ROLE: [RegExp, string][] = [
  [/Paint_ColorChange/, "paint"],
  [/Paint_Black|Plastic_Shiny_Black/, "gloss"],
  [/Lens_Clear_2_LensFront/, "head"],
  [/Lens_Red/, "tail"],
  [/Lens_Clear|Windows_Tinted/, "glass"],
  [/Mirror/, "mirror"],
  [/Chrome_Black|Rim_Satin_Black|Plastic_Blue/, "darkmetal"],
  [/Chrome_Red/, "red"],
  [/Chrome|Badging|Rim_Chrome|Metal_Brushed|Metal_Cast/, "chrome"],
  [/Tire/, "tire"],
  [/Rotors/, "rotor"],
  [/Metal_Orange/, "caliper"],
  [/Interior/, "interior"],
];
const roleOf = (n: string) => ROLE.find(([re]) => re.test(n))?.[1] ?? "plastic";

export function CarSide3D({ progress, carPx, className, onReady }: { progress: RefObject<number>; carPx: number; className?: string; onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const carPxRef = useRef(carPx);
  const onReadyRef = useRef(onReady);
  useEffect(() => { carPxRef.current = carPx; onReadyRef.current = onReady; }, [carPx, onReady]);

  useEffect(() => {
    const el = host.current, cv = canvas.current;
    if (!el || !cv) return;
    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;
      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return;
      }
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.localClippingEnabled = true;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
      scene.environmentIntensity = 1.1;

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      let gltf;
      try {
        gltf = await loader.loadAsync(MODEL);
      } catch {
        renderer.dispose();
        return;
      }
      if (disposed) { renderer.dispose(); return; }

      const model = gltf.scene;
      model.rotation.y = -Math.PI / 2; // Front −z → +x
      model.updateMatrixWorld(true);
      const b0 = new THREE.Box3().setFromObject(model);
      model.position.set(-(b0.min.x + b0.max.x) / 2, -b0.min.y, -(b0.min.z + b0.max.z) / 2);
      const car = new THREE.Group();
      car.add(model);
      scene.add(car);
      car.updateMatrixWorld(true);
      const LEN = b0.max.x - b0.min.x;
      const HGT = b0.max.y - b0.min.y;

      // Materialien
      const clipSolid = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -50);
      const clipWire = new THREE.Plane(new THREE.Vector3(1, 0, 0), 50);
      const heads: T.MeshPhysicalMaterial[] = [];
      const cache = new Map<string, T.MeshPhysicalMaterial>();
      const meshes: T.Mesh[] = [];
      let headBox: T.Box3 | null = null;
      model.traverse((o) => {
        const m = o as T.Mesh;
        if (!m.isMesh) return;
        meshes.push(m);
        const src = m.material as T.Material;
        const role = roleOf(src.name);
        if (role === "head") {
          const bb = new THREE.Box3().setFromObject(m);
          headBox = headBox ? headBox.union(bb) : bb;
        }
        let p = cache.get(src.name);
        if (!p) {
          p = new THREE.MeshPhysicalMaterial({ name: src.name, side: THREE.DoubleSide, clippingPlanes: [clipSolid] });
          cache.set(src.name, p);
          switch (role) {
            case "paint": Object.assign(p, { metalness: 0.92, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 }); p.color.set(0x8d9299); break;
            case "gloss": Object.assign(p, { metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }); p.color.set(0x0b0c0e); break;
            case "glass": Object.assign(p, { metalness: 0, roughness: 0.03, transparent: true, opacity: 0.6, clearcoat: 1, depthWrite: false }); p.color.set(0x0d0f12); break;
            case "head": Object.assign(p, { metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1, emissiveIntensity: 0 }); p.color.set(0xdfe6ee); p.emissive.set(0xeef4ff); heads.push(p); break;
            case "tail": Object.assign(p, { metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.9, clearcoat: 1, emissiveIntensity: 0.9 }); p.color.set(0x5a080b); p.emissive.set(0xff1a1a); break;
            case "mirror": Object.assign(p, { metalness: 1, roughness: 0.02 }); p.color.set(0xe8eaee); break;
            case "chrome": Object.assign(p, { metalness: 1, roughness: 0.1 }); p.color.set(0xd6d9de); break;
            case "darkmetal": Object.assign(p, { metalness: 0.8, roughness: 0.3 }); p.color.set(0x2a2c31); break;
            case "red": Object.assign(p, { metalness: 0.8, roughness: 0.25 }); p.color.set(0x6d1416); break;
            case "tire": Object.assign(p, { metalness: 0, roughness: 0.88 }); p.color.set(0x141517); break;
            case "rotor": Object.assign(p, { metalness: 0.85, roughness: 0.42 }); p.color.set(0x70747a); break;
            case "caliper": Object.assign(p, { metalness: 0.6, roughness: 0.35 }); p.color.set(0x16c8bd); break;
            case "interior": Object.assign(p, { metalness: 0, roughness: 0.75 }); p.color.set(0x1b1c1f); break;
            default: Object.assign(p, { metalness: 0.1, roughness: 0.55 }); p.color.set(0x121316);
          }
        }
        src.dispose();
        m.material = p;
      });

      // Konstruktionsgitter für den Render-Auftritt
      const wireM = new THREE.LineBasicMaterial({ color: 0x9fe9e3, transparent: true, opacity: 0.55, depthWrite: false, clippingPlanes: [clipWire] });
      const wire = new THREE.Group();
      const inv = new THREE.Matrix4().copy(car.matrixWorld).invert();
      meshes.forEach((m) => {
        if (/Interior/.test((m.material as T.Material).name)) return;
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), wireM);
        m.updateWorldMatrix(true, false);
        e.applyMatrix4(inv.clone().multiply(m.matrixWorld));
        wire.add(e);
      });
      car.add(wire);

      // Räder
      const spin: { o: T.Object3D; base: T.Quaternion; axis: T.Vector3 }[] = [];
      model.traverse((o) => {
        if (!/^Wheel[FR][DP]Spin$/.test(o.name)) return;
        const base = o.quaternion.clone();
        spin.push({ o, base, axis: new THREE.Vector3(1, 0, 0).applyQuaternion(base.clone().invert()) });
      });
      const rw = model.getObjectByName("WheelRP");
      const WR = rw ? (new THREE.Box3().setFromObject(rw).max.y - new THREE.Box3().setFromObject(rw).min.y) / 2 : 0.36;
      const qSpin = new THREE.Quaternion();

      // Licht
      const key = new THREE.DirectionalLight(0xffffff, 1.5);
      key.position.set(2, 7, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xbff4f0, 0.9);
      rim.position.set(-6, 2.5, -3);
      scene.add(rim);

      // Bodenschatten (weicher Fleck)
      const sc = document.createElement("canvas");
      sc.width = 256; sc.height = 64;
      const sctx = sc.getContext("2d")!;
      const g = sctx.createRadialGradient(128, 32, 4, 128, 32, 128);
      g.addColorStop(0, "rgba(0,0,0,0.85)"); g.addColorStop(0.6, "rgba(0,0,0,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = g; sctx.fillRect(0, 0, 256, 64);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(LEN * 1.2, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.004;
      car.add(shadow);

      // Scheinwerferkegel: Lichtfächer auf Höhe der Scheinwerfer nach vorn
      const hb = headBox as T.Box3 | null;
      const hy = hb ? (hb.min.y + hb.max.y) / 2 - car.position.y : HGT * 0.42;
      const hx = hb ? hb.max.x : LEN / 2;
      const bc = document.createElement("canvas");
      bc.width = 256; bc.height = 128;
      const bctx = bc.getContext("2d")!;
      const bg = bctx.createLinearGradient(0, 0, 256, 0);
      bg.addColorStop(0, "rgba(235,245,255,0.75)"); bg.addColorStop(0.35, "rgba(235,245,255,0.22)"); bg.addColorStop(1, "rgba(235,245,255,0)");
      bctx.fillStyle = bg;
      bctx.beginPath(); bctx.moveTo(0, 56); bctx.lineTo(256, 0); bctx.lineTo(256, 128); bctx.lineTo(0, 72); bctx.closePath(); bctx.fill();
      const beamMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.25), beamMat);
      beam.position.set(hx + 1.6, hy - 0.08, b0.max.z - (b0.min.z + b0.max.z) / 2 + 0.05);
      car.add(beam);

      // Kamera: orthografisch, leicht erhöht – Maßstab über carPx (Pixel je Fahrzeuglänge)
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
      cam.position.set(0, 1.6, 14);
      cam.lookAt(0, 0.62, 0);
      let W = 0, H = 0, ppm = 1;
      const size = () => {
        W = el.clientWidth; H = el.clientHeight;
        renderer.setSize(W, H, false);
        ppm = carPxRef.current / LEN;
        const hw = W / ppm / 2, hh = H / ppm / 2;
        cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh;
        const yc = hh - 0.3; // Bildunterkante 0,3 m unter dem Boden
        cam.position.set(0, yc + 1.1, 14);
        cam.lookAt(0, yc, 0);
        cam.updateProjectionMatrix();
        dirty = true;
      };
      let dirty = true, lastP = -1, raf = 0, visible = true;
      let t0 = 0; // Render-Auftritt startet beim ersten sichtbaren Bild
      const REVEAL = reduced ? 0 : 1500;
      const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
      io.observe(el);
      const ro = new ResizeObserver(size);
      ro.observe(el);
      size();

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible) return;
        if (!t0) t0 = now;
        if (carPxRef.current / LEN !== ppm) size();
        const p = progress.current ?? 0;
        const tr = REVEAL ? Math.min(1, (now - t0) / REVEAL) : 1;
        const lights = REVEAL ? Math.min(1, Math.max(0, (now - t0 - REVEAL) / 600)) : 1;
        if (p === lastP && !dirty && tr >= 1 && lights >= 1) return;
        dirty = false; lastP = p;
        // Position: Fahrzeugmitte von carPx/2 bis W − carPx/2 (wie die Stationen im DOM)
        const xPx = carPxRef.current / 2 + p * (W - carPxRef.current);
        car.position.x = (xPx - W / 2) / ppm;
        car.updateMatrixWorld(true);
        const dist = car.position.x;
        qSpin.identity();
        spin.forEach((s) => s.o.quaternion.copy(s.base).multiply(qSpin.setFromAxisAngle(s.axis, -dist / WR)));
        // Render-Naht: von hinten (−x) nach vorn
        const seamX = car.position.x - LEN / 2 - 0.2 + ease(tr) * (LEN + 0.4);
        clipSolid.constant = tr >= 1 ? 1e4 : seamX;
        clipWire.constant = tr >= 1 ? 1e4 : -seamX;
        wire.visible = tr < 1;
        heads.forEach((h) => (h.emissiveIntensity = 1.6 * lights));
        beamMat.opacity = 0.85 * lights;
        renderer.render(scene, cam);
      };
      raf = requestAnimationFrame(frame);
      onReadyRef.current?.();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        renderer.dispose();
        pmrem.dispose();
      };
    };

    // Erst laden, wenn die Strecke in die Nähe kommt
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); void start(); } }, { rootMargin: "800px" });
    near.observe(el);
    return () => { disposed = true; near.disconnect(); cleanup(); };
  }, [progress]);

  return (
    <div ref={host} aria-hidden className={cn("dp-3d", className)}>
      <canvas ref={canvas} className="block size-full" />
    </div>
  );
}
