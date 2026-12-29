"use client";

/* Ablauf als 3D-Bühne: links die acht Schritte, rechts eine Limousine im Studio.
   Jeder Schritt hat eine eigene Kamerafahrt und einen eigenen, ruhigen Effekt
   (Warnblinker, Scan, Lackwechsel, Felge dreht …). Lack: dunkel = weiß, hell = schwarz.
   Läuft nur, solange die Bühne sichtbar ist; reduzierte Bewegung = harte Schnitte. */

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type * as T from "three";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export type AblaufScene = "melden" | "bewerten" | "karosserie" | "mechanik" | "lack" | "felgen" | "aufbereitung" | "folie" | "uebergeben";
export type AblaufStep = { id: string; name: string; subtitle?: string; scene: AblaufScene; /** Zielseite der Leistung */ href: string };

const MODEL = "/models/limousine.glb";
const AUTOPLAY_MS = 6800;

type V3 = [number, number, number];
/** Feste Kamera vorn links (Fahrzeug: y hoch, Front +z, linke Seite +x). */
const CAM = { pos: [5.4, 1.75, 6.2] as V3, look: [0.15, 0.6, 0.05] as V3, fov: 30 };
/** Anzeigedauer je Schritt in der automatischen Vorführung */
const DUR: Partial<Record<AblaufScene, number>> = { lack: 7200, folie: 6800, aufbereitung: 8200, uebergeben: 7600 };
const durOf = (s: AblaufScene) => DUR[s] ?? AUTOPLAY_MS;

const popIn = (x: number) => (x <= 0 ? 0.001 : 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2));
const span = (t: number, a: number, b: number) => {
  const k = Math.min(Math.max((t - a) / (b - a), 0), 1);
  return k * k * (3 - 2 * k);
};

type Api = { show: (scene: AblaufScene) => void; dispose: () => void };

/** Baut die komplette Szene; gibt Steuerung zurück. */
async function createStage(host: HTMLDivElement, cv: HTMLCanvasElement, reduced: boolean, onReady: () => void): Promise<Api | null> {
  const [THREE, { GLTFLoader }, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/environments/RoomEnvironment.js"),
    import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
  ]);

  let renderer: T.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const coarse = matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !coarse;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  const gltf = await new GLTFLoader().loadAsync(MODEL);
  const model = gltf.scene;
  const car = new THREE.Group();
  car.add(model);
  scene.add(car);
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  model.position.y = -box.min.y;
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  const halfW = box.max.x;
  const front = box.max.z;
  const rear = box.min.z;
  const top = box.max.y;

  /* ── Materialien ─────────────────────────────────────────── */
  const disposables: { dispose: () => void }[] = [envTex, pmrem];
  const paint = new THREE.MeshPhysicalMaterial({ name: "paint", metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.04 });
  const glass = new THREE.MeshPhysicalMaterial({ name: "glass", color: 0x0b0d10, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.6, clearcoat: 1, depthWrite: false });
  disposables.push(paint, glass);
  // 05 Lack: neue Farbe hinter der Sprühkante. 07 Wäsche: Schaum von oben, Spülkante von vorn, danach nass glänzend.
  const wipe = { z: { value: rear - 1 }, amt: { value: 0 }, col: { value: new THREE.Color(0xb3121e) } };
  const wash = { foam: { value: 0 }, y: { value: 9 }, rinse: { value: 99 }, wet: { value: 0 }, col: { value: new THREE.Color(0xf4f7fb) } };
  // 01–03 Schaden: echte Delle (Geometrie + Normalen), Kratzer, Lackabplatzer; 03 Schleiffläche
  const dent = { amt: { value: 0 }, c: { value: new THREE.Vector3(halfW, 0.6, 0.55) }, r: { value: 0.36 }, depth: { value: 1 }, sand: { value: 0 } };
  paint.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      uWipeZ: wipe.z, uWipeAmt: wipe.amt, uNew: wipe.col, uFoam: wash.foam, uFoamY: wash.y, uRinseZ: wash.rinse, uWet: wash.wet, uFoamCol: wash.col,
      uDent: dent.amt, uDentC: dent.c, uDentR: dent.r, uDepth: dent.depth, uSand: dent.sand,
    });
    sh.vertexShader =
      "uniform float uDent, uDentR, uDepth;\nuniform vec3 uDentC;\nvarying vec3 vWp;\nfloat dentShape(vec2 d, float R) {\n  float a = atan(d.y, d.x);\n  return length(d / R * vec2(0.78, 1.25)) * (1.0 + 0.17 * sin(a * 3.0 + 1.3) + 0.07 * sin(a * 5.0 - 0.4));\n}\n" +
      sh.vertexShader
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
{
  vec3 wp0 = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vec2 dd = vec2(wp0.z - uDentC.z, wp0.y - uDentC.y);
  vec2 q = dd / uDentR;
  float r = dentShape(dd, uDentR);
  if (uDent > 0.001 && r < 1.0 && wp0.x > uDentC.x - 0.3) {
    float bowl = (1.0 - r * r) * (1.0 - r * r);
    float cr = sin(q.x * 13.0 + sin(q.y * 9.0) * 1.5) * sin(q.y * 11.0 - q.x * 4.0);
    // waagerechte Knickfalte wie bei einem Seitenaufprall
    float fold = exp(-pow((dd.y + dd.x * 0.12) / 0.05, 2.0)) * (1.0 - smoothstep(0.55, 1.0, r));
    transformed += inverse(mat3(modelMatrix)) * vec3(-uDent * uDepth * (bowl * (0.075 + cr * 0.008) + fold * 0.035), 0.0, 0.0);
  }
}`,
        )
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader =
      "uniform float uWipeZ, uWipeAmt, uFoam, uFoamY, uRinseZ, uWet, uDent, uDentR, uSand;\nuniform vec3 uNew, uFoamCol, uDentC;\nvarying vec3 vWp;\nfloat dentShape(vec2 d, float R) {\n  float a = atan(d.y, d.x);\n  return length(d / R * vec2(0.78, 1.25)) * (1.0 + 0.17 * sin(a * 3.0 + 1.3) + 0.07 * sin(a * 5.0 - 0.4));\n}\n" +
      sh.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
float wk = uWipeAmt * (1.0 - smoothstep(uWipeZ - 0.05, uWipeZ + 0.05, vWp.z));
diffuseColor.rgb = mix(diffuseColor.rgb, uNew, wk);
float b1 = 0.5 + 0.5 * sin(vWp.x * 53.0 + sin(vWp.z * 31.0) * 2.0) * sin(vWp.z * 47.0 + vWp.y * 39.0);
float b2 = 0.5 + 0.5 * sin(vWp.y * 71.0 + vWp.z * 23.0) * sin(vWp.x * 67.0 - vWp.z * 59.0);
float bn = b1 * 0.6 + b2 * 0.4;
float fm = uFoam * smoothstep(uFoamY - 0.04, uFoamY + 0.04, vWp.y + (bn - 0.5) * 0.14)
  * smoothstep(uRinseZ - 0.07, uRinseZ + 0.07, vWp.z + (bn - 0.5) * 0.18);
vec2 dq = vec2(vWp.z - uDentC.z, vWp.y - uDentC.y);
float r0 = dentShape(dq, uDentR);
float onSide = step(uDentC.x - 0.3, vWp.x);
float dm = uDent * (1.0 - smoothstep(0.8, 1.0, r0)) * onSide;
float n1 = fract(sin(dot(floor(dq * 60.0), vec2(12.9898, 78.233))) * 43758.5453);
float scr = smoothstep(0.96, 1.0, abs(sin(dq.x * 85.0 + dq.y * 22.0 + sin(dq.y * 40.0) * 1.3))) * step(0.6, n1) * (1.0 - smoothstep(0.25, 0.75, r0)) * 0.7;
float chip = step(0.94, n1) * (1.0 - smoothstep(0.15, 0.55, r0));
float fold0 = exp(-pow((dq.y + dq.x * 0.12) / 0.05, 2.0)) * (1.0 - smoothstep(0.55, 1.0, r0));
diffuseColor.rgb *= 1.0 - dm * (0.3 * (1.0 - r0) * (1.0 - r0) + 0.25 * fold0);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72, 0.73, 0.75), dm * scr);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.15, 0.16, 0.17), dm * chip);
float sd = uSand * (1.0 - smoothstep(0.85, 1.05, r0)) * onSide;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.57, 0.59) * (0.93 + 0.07 * sin(r0 * 160.0)), sd);
diffuseColor.rgb = mix(diffuseColor.rgb, uFoamCol * mix(0.8, 1.0, bn), fm * 0.96);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(mix(roughnessFactor, 0.06, uWet), 0.75, sd), 0.95, fm);\nroughnessFactor = mix(roughnessFactor, 0.3, dm * scr);",
        )
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor * (1.0 - fm) * (1.0 - sd), 1.0, dm * scr);")
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
if (dm > 0.001) {
  float rn = clamp(r0, 0.0, 1.0);
  vec2 gb = -(dq / max(length(dq), 1e-4)) * 4.0 * rn * (1.0 - rn * rn) * 0.9;
  float fy = (dq.y + dq.x * 0.12) / 0.05;
  gb.y += -2.0 * fy * exp(-fy * fy) * (1.0 - smoothstep(0.55, 1.0, rn)) * 0.7;
  vec2 q = dq / uDentR;
  vec2 gc = vec2(cos(q.x * 13.0 + sin(q.y * 9.0) * 1.5) * 13.0 * sin(q.y * 11.0 - q.x * 4.0), sin(q.x * 13.0 + sin(q.y * 9.0) * 1.5) * cos(q.y * 11.0 - q.x * 4.0) * 11.0) * 0.06;
  vec2 gt = (gb * 1.25 + gc * 0.22) * (1.0 - smoothstep(0.85, 1.0, r0));
  normal = normalize(normal + (viewMatrix * vec4(0.0, gt.y, gt.x, 0.0)).xyz * dm);
}`,
        )
        .replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\nif (dm > 0.001) clearcoatNormal = normal;")
        .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= (1.0 - fm) * (1.0 - sd);")
        .replace("#include <opaque_fragment>", "#include <opaque_fragment>\nfloat edge = uWipeAmt * exp(-pow((vWp.z - uWipeZ) / 0.06, 2.0));\ngl_FragColor.rgb += vec3(1.0, 0.9, 0.85) * edge * 0.6;");
  };
  paint.customProgramCacheKey = () => "wirida-paint";

  const meshes: T.Mesh[] = [];
  model.traverse((o) => {
    const m = o as T.Mesh;
    if (!m.isMesh) return;
    meshes.push(m);
    const swap = (mat: T.Material) => {
      const name = mat.name;
      if (name === "W222 - Car Color") return paint;
      if (/Glass/.test(name)) return glass;
      const s = mat as T.MeshPhysicalMaterial;
      if ("transmission" in s) s.transmission = 0;
      return mat;
    };
    m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
    const isGlass = m.material === glass;
    m.castShadow = !isGlass;
    m.receiveShadow = !isGlass;
  });

  // Kühlergrill: das Modell hat mittig eine schwarze Abdeckplatte vor den Chromlamellen –
  // als dunkler Streifen sichtbar. Diese Dreiecke entfernen, damit der Grill durchgehend wirkt.
  meshes.forEach((m) => {
    const mat = m.material as T.Material;
    if (!/Body/.test(m.parent?.name ?? "") || mat.name !== "W222 - Glossy Black" || !m.geometry.index) return;
    const g = m.geometry;
    const P = g.attributes.position;
    const inPlate = (i: number) => Math.abs(P.getX(i)) < 0.13 && P.getY(i) > 0.59 && P.getY(i) < 0.79 && P.getZ(i) > 2.5;
    const src = g.index!;
    const keep: number[] = [];
    for (let i = 0; i < src.count; i += 3) {
      const a = src.getX(i), b = src.getX(i + 1), c = src.getX(i + 2);
      if (!(inPlate(a) && inPlate(b) && inPlate(c))) keep.push(a, b, c);
    }
    g.setIndex(keep);
  });

  const wheels = ["Ft.L", "Ft.R", "Bk.L", "Bk.R"].map((k) => model.getObjectByName(`W222Wheel${k.replace(".", "")}`)).filter(Boolean) as T.Object3D[];
  const wheelFL = model.getObjectByName("W222WheelFtL") ?? wheels[0];
  const wheelPos = wheelFL ? wheelFL.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0.82, 0.35, 1.69);
  const wheelBase = wheelFL ? wheelFL.position.clone() : new THREE.Vector3();

  /* ── Licht, Boden, Schatten ─────────────────────────────── */
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(2.5, 9, 3.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 });
  key.shadow.radius = 6;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xffffff, 0.7);
  rim.position.set(-6, 3, -5);
  scene.add(rim);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.4 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  disposables.push(floorMat, floor.geometry);

  const radialTex = (stops: [number, string][], size = 256) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    disposables.push(t);
    return t;
  };
  const aoTex = radialTex([[0, "rgba(0,0,0,0.85)"], [0.5, "rgba(0,0,0,0.4)"], [1, "rgba(0,0,0,0)"]], 128);
  const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false });
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), aoMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.004;
  ao.scale.set(halfW * 2.5, front - rear + 0.9, 1);
  scene.add(ao);
  disposables.push(aoMat, ao.geometry);

  const glowTex = radialTex([[0, "rgba(255,255,255,1)"], [0.12, "rgba(255,255,255,0.75)"], [0.4, "rgba(255,255,255,0.18)"], [1, "rgba(255,255,255,0)"]]);
  const ringTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.strokeStyle = "#fff";
    g.lineWidth = 10;
    g.beginPath();
    g.arc(128, 128, 110, 0, Math.PI * 2);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    disposables.push(t);
    return t;
  })();
  const starTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.2, "rgba(255,255,255,0.4)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#fff";
    for (const [w, h] of [
      [4, 128],
      [128, 4],
    ]) g.fillRect(64 - w / 2, 64 - h / 2, w, h);
    const t = new THREE.CanvasTexture(c);
    disposables.push(t);
    return t;
  })();

  const sprite = (map: T.Texture, color: number, scale: number, additive = true) => {
    const m = new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const s = new THREE.Sprite(m);
    s.scale.setScalar(scale);
    disposables.push(m);
    return s;
  };

  /* ── Effekte (alle immer da, Deckkraft über amt[Szene]) ─── */
  const fx = new THREE.Group();
  car.add(fx);
  const amt: Record<AblaufScene, number> = { melden: 0, bewerten: 0, karosserie: 0, mechanik: 0, lack: 0, felgen: 0, aufbereitung: 0, folie: 0, uebergeben: 0 };

  const ray = new THREE.Raycaster();
  const hitOf = (origin: T.Vector3, dir: T.Vector3) => {
    ray.set(origin, dir);
    return ray.intersectObjects(meshes, false)[0];
  };
  // echte Türoberfläche für Delle und Schleifer
  const doorHit = hitOf(new THREE.Vector3(5, dent.c.value.y, dent.c.value.z), new THREE.Vector3(-1, 0, 0));
  if (doorHit) dent.c.value.x = doorHit.point.x;
  const surfX = dent.c.value.x;

  // 01 Warnblinker vorn: LED-Leiste, Lichthof, Streiflicht + echtes Licht auf Lack und Boden
  const hazards: T.Sprite[] = [];
  const hzGain = [1, 0.8, 0.45];
  const hzLights: T.PointLight[] = [];
  for (const sx of [1, -1]) {
    const p: V3 = [sx * (halfW - 0.2), 0.69, front - 0.2];
    const led = sprite(glowTex, 0xffb53a, 1);
    led.scale.set(0.42, 0.07, 1);
    const halo = sprite(glowTex, 0xff9a1a, 0.95);
    const flare = sprite(glowTex, 0xffc46b, 1);
    flare.scale.set(2.4, 0.035, 1);
    for (const s of [led, halo, flare]) {
      s.position.set(...p);
      s.material.depthTest = false;
      s.renderOrder = 5;
      fx.add(s);
      hazards.push(s);
    }
    const pl = new THREE.PointLight(0xff9a1a, 0, 2.8, 2);
    pl.position.set(p[0] + sx * 0.3, p[1], p[2] + 0.35);
    fx.add(pl);
    hzLights.push(pl);
  }
  // Warndreieck hinter dem Fahrzeug
  const triMat = new THREE.MeshPhysicalMaterial({ color: 0xc81a1a, roughness: 0.25, clearcoat: 1, emissive: 0xff2a14, emissiveIntensity: 0, transparent: true, opacity: 0 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0 });
  const triShape = new THREE.Shape();
  const TS = 0.52;
  triShape.moveTo(-TS / 2, 0);
  triShape.lineTo(TS / 2, 0);
  triShape.lineTo(0, (TS * Math.sqrt(3)) / 2);
  triShape.closePath();
  const TI = TS - 0.17;
  const hole = new THREE.Path();
  hole.moveTo(-TI / 2, 0.048);
  hole.lineTo(0, 0.048 + (TI * Math.sqrt(3)) / 2);
  hole.lineTo(TI / 2, 0.048);
  hole.closePath();
  triShape.holes.push(hole);
  const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 });
  const legGeo = new THREE.BoxGeometry(0.012, 0.012, 0.26);
  disposables.push(triMat, legMat, triGeo, legGeo);
  const warn = new THREE.Group();
  const triMesh = new THREE.Mesh(triGeo, triMat);
  triMesh.position.y = 0.035;
  triMesh.rotation.x = -0.22;
  triMesh.castShadow = true;
  warn.add(triMesh);
  for (const lx of [-0.17, 0.17]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.012, -0.08);
    leg.rotation.y = lx > 0 ? -0.5 : 0.5;
    warn.add(leg);
  }
  warn.position.set(halfW + 0.42, 0, rear + 0.55);
  warn.rotation.y = Math.atan2(CAM.pos[0] - warn.position.x, CAM.pos[2] - warn.position.z);
  scene.add(warn);
  const hotPos = new THREE.Vector3(halfW + 0.02, 0.62, 0.55);
  const hotDot = sprite(glowTex, 0xff4b36, 0.32);
  const hotRing = sprite(ringTex, 0xff4b36, 0.3, false);
  hotDot.position.copy(hotPos);
  hotRing.position.copy(hotPos);
  hotRing.material.depthTest = false;
  fx.add(hotDot, hotRing);

  // 02 Scan: Kantenlinien der Karosserie leuchten in einem Band, das über das Auto läuft
  const scanA = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const scanB = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  // 03 Schadenmanagement: Tür vorne links wird getauscht. Das Modell hat keine eigene Tür –
  // der Türbereich wird per Clipping aus der Karosserie geschnitten und als Kopie bewegt.
  const DOOR = { x: halfW - 0.24, y0: 0.22, y1: top - 0.08, z0: 0.02, z1: 1.26 };
  const boxPlanes = [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -DOOR.x),
    new THREE.Plane(new THREE.Vector3(0, 1, 0), -DOOR.y0),
    new THREE.Plane(new THREE.Vector3(0, -1, 0), DOOR.y1),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -DOOR.z0),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), DOOR.z1),
  ];
  // Umgekehrte Ebenen + clipIntersection schneiden genau den Kasten heraus; „aus“ = Ebene weit weg
  const doorCut = boxPlanes.map((p) => p.clone().negate());
  const setCut = (on: boolean) => (doorCut[0].constant = on ? DOOR.x : 1e5);
  setCut(false);
  // Kopie der Tür hängt an einem Scharnier an der Vorderkante; ihr Clipping-Kasten wandert mit
  const doorPlanes = boxPlanes.map((p) => p.clone());
  const hinge = new THREE.Vector3(halfW - 0.12, 0, DOOR.z1);
  const doorPivot = new THREE.Group();
  doorPivot.position.copy(hinge);
  const door = new THREE.Group();
  door.position.copy(hinge).negate();
  doorPivot.add(door);
  const doorMats: { m: T.Material; base: number; clear: boolean }[] = [];
  const doorPaint = paint.clone();
  doorPaint.onBeforeCompile = paint.onBeforeCompile;
  doorPaint.customProgramCacheKey = () => "wirida-paint-door";
  disposables.push(doorPaint);
  const doorMat = (mat: T.Material) => {
    const d = mat === paint ? doorPaint : mat.clone();
    if (d !== doorPaint) disposables.push(d);
    d.clippingPlanes = doorPlanes;
    d.clipIntersection = false;
    doorMats.push({ m: d, base: d.opacity, clear: d.transparent });
    return d;
  };
  {
    const inv0 = new THREE.Matrix4().copy(car.matrixWorld).invert();
    const own = new Map<T.Material, T.Material>();
    meshes.forEach((m) => {
      if (!/Body/.test(m.parent?.name ?? "") && !/Body/.test(m.name)) return;
      // Karosserie: eigene Materialkopien (Chrom usw. teilen sich sonst die Räder), Türbereich ausgeschnitten
      const cutOf = (mat: T.Material) => {
        let c = own.get(mat);
        if (!c) {
          c = mat === paint || mat === glass ? mat : mat.clone();
          if (c !== mat) disposables.push(c);
          c.clippingPlanes = doorCut;
          c.clipIntersection = true;
          own.set(mat, c);
        }
        return c;
      };
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const copy = new THREE.Mesh(m.geometry, Array.isArray(m.material) ? mats.map(doorMat) : doorMat(mats[0]));
      m.material = Array.isArray(m.material) ? mats.map(cutOf) : cutOf(mats[0]);
      m.updateWorldMatrix(true, false);
      copy.applyMatrix4(inv0.clone().multiply(m.matrixWorld));
      door.add(copy);
    });
  }
  doorPivot.visible = false;
  fx.add(doorPivot);
  const wireScan = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, clippingPlanes: [scanA, scanB] });
  disposables.push(wireScan);
  const inv = new THREE.Matrix4().copy(car.matrixWorld).invert();
  meshes.forEach((m) => {
    if (!/Body/.test(m.parent?.name ?? "") && !/Body/.test(m.name)) return;
    const geo = new THREE.EdgesGeometry(m.geometry, 22);
    disposables.push(geo);
    m.updateWorldMatrix(true, false);
    const mtx = inv.clone().multiply(m.matrixWorld);
    const e = new THREE.LineSegments(geo, wireScan);
    e.applyMatrix4(mtx);
    e.renderOrder = 2;
    fx.add(e);
  });
  const scanBar = sprite(glowTex, 0xcfe3ff, 1);
  scanBar.scale.set(0.12, top * 1.4, 1);
  fx.add(scanBar);
  const scanSpots = (
    [
      [halfW + 0.02, 0.55, front - 1.05],
      [halfW + 0.02, 0.62, 0.55],
      [halfW + 0.02, 0.7, rear + 0.95],
    ] as V3[]
  ).map((p) => {
    const s = sprite(ringTex, 0xff4b36, 0.24, false);
    s.material.depthTest = false;
    s.position.set(...p);
    fx.add(s);
    return s;
  });

  // 04 Hebebühne: zwei Säulen + Tragarme
  const liftMat = new THREE.MeshStandardMaterial({ color: 0x24272c, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0 });
  const liftAccent = new THREE.MeshStandardMaterial({ color: 0xd6453a, metalness: 0.3, roughness: 0.5, transparent: true, opacity: 0 });
  disposables.push(liftMat, liftAccent);
  const lift = new THREE.Group();
  scene.add(lift);
  const postGeo = new THREE.BoxGeometry(0.2, 2.6, 0.24);
  const armGeo = new THREE.BoxGeometry(0.08, 0.06, 1.05);
  const capGeo = new THREE.BoxGeometry(0.22, 0.1, 0.26);
  disposables.push(postGeo, armGeo, capGeo);
  const carriages: T.Group[] = [];
  for (const s of [1, -1]) {
    const post = new THREE.Mesh(postGeo, liftMat);
    post.position.set(s * (halfW + 0.45), 1.3, 0.05);
    post.castShadow = true;
    const cap = new THREE.Mesh(capGeo, liftAccent);
    cap.position.set(s * (halfW + 0.45), 2.55, 0.05);
    lift.add(post, cap);
    const cg = new THREE.Group();
    for (const dz of [-0.75, 0.75]) {
      const arm = new THREE.Mesh(armGeo, liftMat);
      arm.position.set(-s * 0.42, 0, dz * 0.55);
      arm.rotation.y = s * dz * 0.9;
      cg.add(arm);
    }
    cg.position.set(s * (halfW + 0.45), 0.12, 0.05);
    lift.add(cg);
    carriages.push(cg);
  }

  // 06 CNC-Lichtkante an der Felge + Funke
  const rimR = 0.25;
  const rimRingMat = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.006, 8, 96), rimRingMat);
  rimRing.rotation.y = Math.PI / 2;
  rimRing.position.copy(wheelPos).add(new THREE.Vector3(0.13, 0, 0));
  fx.add(rimRing);
  disposables.push(rimRingMat, rimRing.geometry);
  const spark = sprite(starTex, 0xffe2a8, 0.28);
  fx.add(spark);

  // 07 Funkeln
  const sparkles = (
    [
      [halfW * 0.6, top - 0.02, 0.2],
      [-halfW * 0.4, top - 0.05, -0.6],
      [halfW + 0.02, 0.85, front - 1.4],
      [halfW + 0.02, 0.7, -1.1],
      [0.3, 0.95, front - 0.6],
      [halfW * 0.3, 0.98, rear + 0.5],
    ] as V3[]
  ).map((p) => {
    const s = sprite(starTex, 0xffffff, 0.4);
    s.position.set(...p);
    fx.add(s);
    return s;
  });

  // 08 Scheinwerfer + Rückleuchten
  const heads = (
    [
      [halfW - 0.33, 0.7, front - 0.04],
      [-(halfW - 0.33), 0.7, front - 0.04],
    ] as V3[]
  ).map((p) => {
    const s = sprite(glowTex, 0xeaf2ff, 1.3);
    s.position.set(...p);
    fx.add(s);
    return s;
  });
  const tails = (
    [
      [halfW - 0.25, 0.93, rear + 0.04],
      [-(halfW - 0.25), 0.93, rear + 0.04],
    ] as V3[]
  ).map((p) => {
    const s = sprite(glowTex, 0xff2a1f, 0.9);
    s.position.set(...p);
    fx.add(s);
    return s;
  });

  // Sprühpartikel (Wasser, Schaum, Lacknebel) als Ringpuffer
  const makeSpray = (n: number, size: number) => {
    const pos = new Float32Array(n * 3).fill(-100);
    const vel = new Float32Array(n * 3);
    const life = new Float32Array(n);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: glowTex, size, transparent: true, depthWrite: false, opacity: 0 });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    fx.add(pts);
    disposables.push(geo, mat);
    let head = 0;
    let acc = 0;
    return {
      mat,
      emit(o: T.Vector3, d: T.Vector3, spread: number, speed: number, rate: number, dt: number, ttl: number) {
        acc += rate * dt;
        while (acc >= 1) {
          acc -= 1;
          const i = head;
          head = (head + 1) % n;
          pos[i * 3] = o.x;
          pos[i * 3 + 1] = o.y;
          pos[i * 3 + 2] = o.z;
          const sp = speed * (0.8 + Math.random() * 0.4);
          vel[i * 3] = d.x * sp + (Math.random() - 0.5) * spread;
          vel[i * 3 + 1] = d.y * sp + (Math.random() - 0.5) * spread;
          vel[i * 3 + 2] = d.z * sp + (Math.random() - 0.5) * spread * 1.6;
          life[i] = ttl * (0.7 + Math.random() * 0.6);
        }
      },
      update(dt: number, g: number, drag: number) {
        for (let i = 0; i < n; i++) {
          if (life[i] <= 0) continue;
          life[i] -= dt;
          if (life[i] <= 0) {
            pos[i * 3 + 1] = -100;
            continue;
          }
          vel[i * 3 + 1] -= g * dt;
          const k = Math.max(0, 1 - drag * dt);
          for (let c = 0; c < 3; c++) {
            vel[i * 3 + c] *= k;
            pos[i * 3 + c] += vel[i * 3 + c] * dt;
          }
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  };
  const water = makeSpray(700, 0.045);
  const foamFx = makeSpray(260, 0.11);
  const mist = makeSpray(420, 0.07);
  // Lanze / Lackierpistole
  const toolMat = new THREE.MeshStandardMaterial({ color: 0x1c1f23, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0 });
  const tool = new THREE.Group();
  const barrelGeo = new THREE.CylinderGeometry(0.02, 0.026, 0.62, 14);
  const gripGeo = new THREE.BoxGeometry(0.05, 0.2, 0.06);
  disposables.push(toolMat, barrelGeo, gripGeo);
  const barrel = new THREE.Mesh(barrelGeo, toolMat);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.x = 0.31;
  const grip = new THREE.Mesh(gripGeo, toolMat);
  grip.position.set(0.56, -0.1, 0);
  grip.rotation.z = -0.25;
  tool.add(barrel, grip);
  fx.add(tool);
  const nozzle = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const shards = makeSpray(160, 0.04);
  let lastT = 0;

  // 08 Geschenk: Band längs und quer, an der echten Karosserie entlang (Raycast), Schleife, Schlüssel
  const ribbonMat = new THREE.MeshPhysicalMaterial({ color: 0xc8161d, roughness: 0.42, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xff8a8a), clearcoat: 0.25, side: THREE.DoubleSide });
  disposables.push(ribbonMat);
  const bandPath = (axis: "x" | "z", c: number) => {
    const pts: T.Vector3[] = [];
    const ctr = new THREE.Vector3(axis === "x" ? c : 0, 0.5, axis === "z" ? c : 0);
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * Math.PI;
      const dir = axis === "z" ? new THREE.Vector3(Math.cos(th), Math.sin(th), 0) : new THREE.Vector3(0, Math.sin(th), Math.cos(th));
      const h = hitOf(ctr.clone().addScaledVector(dir, 7), dir.clone().negate());
      if (h) pts.push(h.point.clone().addScaledVector(dir, 0.014));
    }
    for (let pass = 0; pass < 3; pass++)
      for (let i = 1; i < pts.length - 1; i++) pts[i] = pts[i - 1].clone().add(pts[i]).add(pts[i + 1]).multiplyScalar(1 / 3);
    if (pts.length) {
      const a0 = pts[0];
      const b0 = pts[pts.length - 1];
      pts.unshift(new THREE.Vector3(a0.x, 0.02, a0.z));
      pts.push(new THREE.Vector3(b0.x, 0.02, b0.z));
    }
    return pts;
  };
  const strip = (pts: T.Vector3[], side: T.Vector3, w: number) => {
    const pos = new Float32Array(pts.length * 6);
    const idx: number[] = [];
    pts.forEach((p, i) => {
      pos.set([p.x - side.x * w, p.y - side.y * w, p.z - side.z * w, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w], i * 6);
      if (i < pts.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    disposables.push(g);
    const m = new THREE.Mesh(g, ribbonMat);
    m.castShadow = true;
    m.visible = false;
    fx.add(m);
    return { m, n: idx.length };
  };
  const BAND_Z = -0.2;
  const crossPts = bandPath("z", BAND_Z);
  const bands = [strip(crossPts, new THREE.Vector3(0, 0, 1), 0.075), strip(bandPath("x", 0), new THREE.Vector3(1, 0, 0), 0.075)];
  const roofTop = crossPts.reduce((m, p) => (p.y > m.y ? p : m), new THREE.Vector3(0, top, BAND_Z));
  // Schleife
  const loopGeo = new THREE.TorusGeometry(0.15, 0.032, 14, 48);
  const knotGeo = new THREE.SphereGeometry(0.055, 24, 16);
  const tailGeo = new THREE.PlaneGeometry(0.075, 0.32);
  disposables.push(loopGeo, knotGeo, tailGeo);
  const bow = new THREE.Group();
  for (const sx of [1, -1]) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.position.set(sx * 0.14, 0.11, 0);
    loop.rotation.set(0, sx * 0.35, sx * 0.4);
    loop.scale.set(1, 0.62, 0.35);
    const tail = new THREE.Mesh(tailGeo, ribbonMat);
    tail.position.set(sx * 0.07, 0.02, 0.13);
    tail.rotation.set(-1.25, 0, sx * 0.45);
    bow.add(loop, tail);
  }
  const knot = new THREE.Mesh(knotGeo, ribbonMat);
  knot.position.y = 0.06;
  knot.scale.set(1, 0.8, 0.9);
  bow.add(knot);
  bow.traverse((o) => ((o as T.Mesh).castShadow = true));
  bow.position.copy(roofTop);
  bow.scale.setScalar(0);
  fx.add(bow);
  // Schlüssel mit Anhänger
  const fobMat = new THREE.MeshPhysicalMaterial({ color: 0x0b0c0e, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdadde1, metalness: 1, roughness: 0.12 });
  const tagCanvas = document.createElement("canvas");
  tagCanvas.width = 256;
  tagCanvas.height = 384;
  {
    const g = tagCanvas.getContext("2d")!;
    g.fillStyle = "#f4f1ea";
    g.fillRect(0, 0, 256, 384);
    g.fillStyle = "#15171a";
    g.font = "700 54px Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("WIRIDA", 128, 230);
    g.font = "500 26px Arial, sans-serif";
    g.fillStyle = "#c8161d";
    g.fillText("FERTIG", 128, 280);
    g.beginPath();
    g.arc(128, 70, 18, 0, Math.PI * 2);
    g.fillStyle = "#cfcac0";
    g.fill();
  }
  const tagTex = new THREE.CanvasTexture(tagCanvas);
  tagTex.colorSpace = THREE.SRGBColorSpace;
  tagTex.anisotropy = 4;
  const tagMat = new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.8, side: THREE.DoubleSide });
  const fobGeo = new RoundedBoxGeometry(0.075, 0.03, 0.13, 4, 0.014);
  const stripeGeo = new THREE.BoxGeometry(0.077, 0.007, 0.104);
  const btnGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.004, 24);
  const keyRingGeo = new THREE.TorusGeometry(0.024, 0.0045, 10, 32);
  const tagGeo = new THREE.PlaneGeometry(0.075, 0.112);
  disposables.push(fobMat, chromeMat, tagTex, tagMat, fobGeo, stripeGeo, btnGeo, keyRingGeo, tagGeo);
  const keyObj = new THREE.Group();
  const fob = new THREE.Mesh(fobGeo, fobMat);
  const stripe = new THREE.Mesh(stripeGeo, chromeMat);
  const btn = new THREE.Mesh(btnGeo, chromeMat);
  btn.position.set(0, 0.016, 0.02);
  const kRing = new THREE.Mesh(keyRingGeo, chromeMat);
  kRing.position.z = -0.085;
  kRing.rotation.x = Math.PI / 2;
  const tag = new THREE.Mesh(tagGeo, tagMat);
  tag.position.set(0, 0, -0.16);
  tag.rotation.x = -Math.PI / 2;
  keyObj.add(fob, stripe, btn, kRing, tag);
  keyObj.traverse((o) => ((o as T.Mesh).castShadow = true));
  keyObj.rotation.x = -1.15;
  const keyHolder = new THREE.Group();
  keyHolder.add(keyObj);
  keyHolder.scale.setScalar(0);
  fx.add(keyHolder);

  // 07 Waschportal (Modell wird nachgeladen), Bürsten drehen
  const archMetal = new THREE.MeshPhysicalMaterial({ color: 0x2a2d31, metalness: 0.8, roughness: 0.35, transparent: true, opacity: 0 });
  const archGlass = new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0, toneMapped: false });
  const brushMat = new THREE.MeshPhysicalMaterial({ color: 0xd6453a, roughness: 0.9, transparent: true, opacity: 0, side: THREE.DoubleSide });
  disposables.push(archMetal, archGlass, brushMat);
  const arch = new THREE.Group();
  arch.visible = false;
  scene.add(arch);
  const brushes: { o: T.Object3D; axis: "x" | "y" }[] = [];
  const archTop = top + 0.32;
  // Bürstenstreifen: feine Fasern in zwei Rottönen, damit die Drehung sichtbar ist
  const bc = document.createElement("canvas");
  bc.width = 256;
  bc.height = 64;
  const bg = bc.getContext("2d")!;
  bg.fillStyle = "#7a1712";
  bg.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 260; i++) {
    bg.fillStyle = i % 3 ? "rgba(255,120,105,0.4)" : "rgba(20,0,0,0.55)";
    bg.fillRect(Math.random() * 256, 0, 1 + Math.random() * 2, 64);
  }
  const bTex = new THREE.CanvasTexture(bc);
  bTex.colorSpace = THREE.SRGBColorSpace;
  bTex.wrapS = bTex.wrapT = THREE.RepeatWrapping;
  bTex.repeat.set(3, 6);
  brushMat.map = bTex;
  brushMat.color.set(0xffffff);
  disposables.push(bTex);
  {
    const postGeo = new RoundedBoxGeometry(0.16, archTop, 0.34, 3, 0.05);
    const beamGeo = new RoundedBoxGeometry(halfW * 2 + 1.06, 0.18, 0.34, 3, 0.05);
    const ledGeo = new THREE.BoxGeometry(halfW * 2 + 0.9, 0.025, 0.36);
    // Bürsten mit unruhiger Kontur (Fasern), nicht als glatte Rolle
    const fuzz = (g: T.BufferGeometry, r: number) => {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 1 + (Math.random() - 0.5) * 0.22 * (0.04 / r) * 5;
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      return g;
    };
    const vGeo = fuzz(new THREE.CylinderGeometry(0.2, 0.2, archTop - 0.3, 64, 24, true), 0.2);
    const hGeo = fuzz(new THREE.CylinderGeometry(0.18, 0.18, halfW * 2 + 0.1, 64, 24, true), 0.18);
    disposables.push(postGeo, beamGeo, ledGeo, vGeo, hGeo);
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(postGeo, archMetal);
      p.position.set(s * (halfW + 0.45), archTop / 2, 0);
      p.castShadow = true;
      arch.add(p);
      const v = new THREE.Mesh(vGeo, brushMat);
      v.position.set(s * (halfW + 0.14), (archTop - 0.3) / 2 + 0.04, 0);
      arch.add(v);
      brushes.push({ o: v, axis: "y" });
    }
    const beam = new THREE.Mesh(beamGeo, archMetal);
    beam.position.y = archTop;
    beam.castShadow = true;
    arch.add(beam);
    const led = new THREE.Mesh(ledGeo, archGlass);
    led.position.y = archTop - 0.1;
    arch.add(led);
    const h = new THREE.Mesh(hGeo, brushMat);
    h.rotation.order = "ZYX";
    h.rotation.z = Math.PI / 2;
    h.position.y = top + 0.15;
    arch.add(h);
    brushes.push({ o: h, axis: "x" });
  }

  // Echte Werkzeug-Modelle nachladen (Schleife, Schlüssel); bis dahin die einfachen Formen
  let gone = false;
  const toolLoader = new GLTFLoader();
  const loadTool = (url: string) =>
    toolLoader
      .loadAsync(url)
      .then((g) => g.scene)
      .catch(() => null);
  const ownMats = (root: T.Object3D) =>
    root.traverse((o) => {
      const m = o as T.Mesh;
      if (!m.isMesh) return;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => disposables.push(x));
    });
  const fitTo = (root: T.Object3D, size: number) => {
    const b = new THREE.Box3().setFromObject(root);
    const s = b.getSize(new THREE.Vector3());
    root.scale.multiplyScalar(size / Math.max(s.x, s.y, s.z));
  };
  void Promise.all([loadTool("/models/tools/bow.glb"), loadTool("/models/tools/key.glb")]).then(([bm, km]) => {
    if (gone) return;
    if (bm) {
      // aufrechte Schleife auf dem Dach, Bänder unterhalb der Dachlinie abgeschnitten
      ownMats(bm);
      const bowMat = ribbonMat.clone();
      bowMat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -(roofTop.y - 0.005))];
      disposables.push(bowMat);
      bm.traverse((o) => {
        const m = o as T.Mesh;
        if (!m.isMesh) return;
        m.material = bowMat;
        m.castShadow = true;
      });
      fitTo(bm, 0.85);
      const b = new THREE.Box3().setFromObject(bm);
      bm.position.set(-(b.min.x + b.max.x) / 2, -b.min.y - (b.max.y - b.min.y) * 0.42, -(b.min.z + b.max.z) / 2);
      bow.clear();
      bow.add(bm);
    }
    if (km) {
      ownMats(km);
      km.traverse((o) => ((o as T.Mesh).castShadow = true));
      km.rotation.y = Math.PI / 2;
      fitTo(km, 0.15);
      const b = new THREE.Box3().setFromObject(km);
      km.position.set(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2);
      keyObj.remove(fob, stripe, btn);
      keyObj.add(km);
      const end = -(b.max.z - b.min.z) / 2;
      kRing.position.z = end - 0.012;
      tag.position.z = end - 0.08;
    }
  });

  /* ── Theme ──────────────────────────────────────────────── */
  let light = false;
  let aoBase = 0.9;
  const applyTheme = () => {
    light = document.documentElement.dataset.theme === "light";
    // dunkel: Anthrazit metallic, hell: Schwarz
    paint.color.set(light ? 0x0f1012 : 0x3b3f45);
    paint.metalness = light ? 0 : 0.55;
    paint.roughness = light ? 0.2 : 0.3;
    paint.envMapIntensity = light ? 0.28 : 0.9;
    paint.clearcoat = light ? 0.6 : 1;
    wireScan.color.set(light ? 0x1d2a3a : 0xdfeaff);
    doorPaint.color.copy(paint.color);
    doorPaint.metalness = paint.metalness;
    doorPaint.roughness = paint.roughness;
    doorPaint.envMapIntensity = paint.envMapIntensity;
    doorPaint.clearcoat = paint.clearcoat;
    floorMat.opacity = light ? 0.22 : 0.5;
    aoBase = light ? 0.45 : 0.9;
    shards.mat.color.set(light ? 0x8d939a : 0xd5d9de);
    wash.col.value.set(light ? 0xf6f8fb : 0xd3dde9);
    water.mat.color.set(light ? 0x6d9fd6 : 0xcfe6ff);
    water.mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    foamFx.mat.color.set(light ? 0xffffff : 0xe4ebf3);
    mist.mat.color.copy(wipe.col.value);
    liftMat.color.set(light ? 0x2b2f35 : 0x3a3e45);
    // additives Licht verschwindet auf Weiß → im hellen Modus normal mischen
    for (const s of [...hazards, ...heads, ...tails, hotDot, spark, ...sparkles, scanBar]) {
      s.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      s.material.needsUpdate = true;
    }
    scanBar.material.color.set(light ? 0x5f86c9 : 0xcfe3ff);
    for (const s of sparkles) s.material.color.set(light ? 0xc9a24a : 0xffffff);
    for (const h of heads) h.material.color.set(light ? 0x8fb2f0 : 0xeaf2ff);
  };
  applyTheme();
  const mo = new MutationObserver(applyTheme);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ── Größe ──────────────────────────────────────────────── */
  let aspect = 1;
  const resize = () => {
    const r = host.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  /* ── Ablauf: Fahrzeug fällt auf die Bühne, landet, dann läuft der Schritt ── */
  let active: AblaufScene = "melden";
  let stepT = 0;
  let dropY = reduced ? 0 : 3.6;
  let dropV = 0;
  let landed = reduced;
  let shake = 0;

  const show = (s: AblaufScene) => {
    if (s === active && (stepT > 0 || !landed)) return;
    active = s;
    stepT = 0;
    lastT = 0;
    if (!reduced) {
      dropY = 3.6;
      dropV = 0;
      landed = false;
    }
  };

  /* ── Bildschleife ───────────────────────────────────────── */
  let visible = false;
  let raf = 0;
  let last = performance.now();
  let lifted = 0;
  const wheelSpin = { v: 0, a: 0 };
  const look = new THREE.Vector3(...CAM.look);
  const tmpV = new THREE.Vector3();
  const tmpW = new THREE.Vector3();

  const frame = (dt: number) => {
    // Kamera steht; schmale Bühne → etwas weiter weg
    const far = Math.max(1, 1.3 / aspect) * 1.12;
    camera.position.set(...CAM.pos).sub(look).multiplyScalar(far).add(look);
    camera.fov = CAM.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(look);

    // Fall + zwei kleine Federungs-Hüpfer
    if (!landed) {
      dropV -= 24 * dt;
      dropY += dropV * dt;
      if (dropY <= 0) {
        dropY = 0;
        if (dropV < -3) {
          dropV = -dropV * 0.2;
          shake = 0.7;
        } else {
          dropV = 0;
          landed = true;
        }
      }
    } else stepT += dt;
    shake *= Math.exp(-dt * 6);

    // Effekt-Stärken weich ein-/ausblenden (erst nach der Landung)
    const rate = reduced ? 1 : Math.min(1, dt * 3.2);
    (Object.keys(amt) as AblaufScene[]).forEach((s) => (amt[s] += ((s === active && landed ? 1 : 0) - amt[s]) * rate));
    const t = reduced ? 6 : stepT;

    // 01 Aufprall: Delle, Splitter, Warnblinker vorn, Warndreieck
    // 03: seitlicher Treffer in die Tür
    if (active === "karosserie" && landed && !reduced && lastT < 0.3 && t >= 0.3) {
      shards.emit(nozzle.set(surfX + 0.03, dent.c.value.y, dent.c.value.z), aim.set(1, 0.3, -0.2).normalize(), 2, 2.1, 60 / Math.max(dt, 1e-3), dt, 1);
      shake = 1;
    }
    if (active === "melden" && landed && !reduced && lastT < 0.35 && t >= 0.35) {
      shards.emit(nozzle.set(surfX + 0.03, dent.c.value.y, dent.c.value.z), aim.set(1, 0.45, 0.25).normalize(), 2.2, 2.3, 80 / Math.max(dt, 1e-3), dt, 1.1);
      shake = 1;
    }
    shards.update(dt, 9, 0.4);
    shards.mat.opacity = Math.max(amt.melden, amt.karosserie);
    let dentTarget = 0;
    if (active === "melden") dentTarget = landed ? span(t, 0.33, 0.38) : 0;
    else if (active === "bewerten") dentTarget = 1;
    else if (active === "karosserie") dentTarget = landed && t < 2.45 ? span(t, 0.28, 0.34) : 0;
    dent.amt.value += (dentTarget - dent.amt.value) * (reduced ? 1 : Math.min(1, dt * 12));
    const ph = (t - 0.6) % 0.8;
    const blink = reduced ? 1 : t > 0.6 ? span(ph, 0, 0.05) * (1 - span(ph, 0.38, 0.46)) : 0;
    hazards.forEach((s, i) => (s.material.opacity = amt.melden * blink * hzGain[i % 3]));
    hzLights.forEach((l) => (l.intensity = amt.melden * blink * 4));
    warn.visible = amt.melden > 0.01;
    warn.scale.set(1, popIn(span(t, 0.9, 1.4)), 1);
    triMat.opacity = legMat.opacity = amt.melden;
    triMat.emissiveIntensity = amt.melden * blink * 0.6;

    // 02 Scan (vor und zurück); Delle wird markiert
    const len = front - rear + 0.6;
    const u = reduced ? 0.5 : (t / 2.2) % 2;
    const tri = u < 1 ? u : 2 - u;
    const zScan = front + 0.3 - tri * len;
    scanA.constant = zScan + 0.04;
    scanB.constant = -(zScan - 0.55);
    wireScan.opacity = amt.bewerten * 0.9;
    scanBar.position.set(halfW + 0.05, top * 0.55, zScan);
    scanBar.material.opacity = amt.bewerten * 0.85;
    scanSpots.forEach((s, i) => {
      const seen = t > 2.2 || zScan < s.position.z;
      const p = (t * 0.8 + i * 0.3) % 1;
      s.material.opacity = amt.bewerten * (seen ? 0.95 : 0);
      s.scale.setScalar(0.18 + p * 0.1);
    });
    const pulse = (t * 0.9) % 1;
    const hotA = amt.bewerten * (t > 1.2 ? 1 : 0);
    hotDot.material.opacity = hotA * 0.8;
    hotRing.material.opacity = hotA * (1 - pulse);
    hotRing.scale.setScalar(0.3 + pulse * 0.6);

    // 03 Schadenmanagement: Tür eingedrückt → schwenkt auf, wird ausgehängt; neue Tür wird eingehängt und fällt ins Schloss
    const swap = active === "karosserie" && landed;
    setCut(swap);
    doorPivot.visible = swap;
    dent.depth.value = active === "karosserie" ? 2.1 : 1;
    dent.r.value = active === "karosserie" ? 0.44 : 0.36;
    if (swap) {
      const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const back = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
      const OPEN = -1.05;
      let ang = 0;
      let lift = 0;
      let alpha = 1;
      if (t < 2.45) {
        // alte Tür: aufschwenken, dann aus den Scharnieren heben und weg
        ang = OPEN * io(span(t, 1.0, 1.75));
        lift = io(span(t, 1.75, 2.35));
        alpha = 1 - span(t, 2.15, 2.35);
      } else {
        // neue Tür: von oben einhängen, dann zuschwenken (leichtes Nachfedern)
        lift = 1 - io(span(t, 2.5, 3.1));
        ang = OPEN * (1 - back(span(t, 3.15, 3.8)));
        alpha = span(t, 2.5, 2.7);
      }
      doorPivot.rotation.y = ang;
      doorPivot.position.set(hinge.x + lift * 0.55, hinge.y + lift * 0.45, hinge.z + lift * 0.25);
      doorPivot.updateMatrixWorld(true);
      boxPlanes.forEach((p, i) => doorPlanes[i].copy(p).applyMatrix4(door.matrixWorld));
      for (const d of doorMats) {
        d.m.opacity = d.base * alpha;
        d.m.transparent = d.clear || alpha < 0.999;
      }
      if (!reduced && lastT < 3.62 && t >= 3.62) shake = 0.45;
    }

    // 04 Hebebühne
    const liftTarget = active === "mechanik" && landed ? span(t, 0.6, 2.4) * 0.55 : 0;
    lifted += (liftTarget - lifted) * Math.min(1, dt * 4);
    if (reduced) lifted = active === "mechanik" ? 0.55 : 0;
    car.position.y = lifted + dropY;
    car.rotation.z = Math.sin(performance.now() * 0.05) * 0.008 * shake;
    liftMat.opacity = amt.mechanik;
    liftAccent.opacity = amt.mechanik;
    lift.visible = amt.mechanik > 0.01;
    for (const c of carriages) c.position.y = 0.12 + lifted;
    aoMat.opacity = aoBase * Math.max(0, 1 - car.position.y / 2.2);
    ao.scale.set(halfW * 2.5 * (1 + car.position.y * 0.25), (front - rear + 0.9) * (1 + car.position.y * 0.15), 1);

    // 05 Lack: neue Farbe hinter der Sprühkante, Pistole schwingt auf und ab
    // Folierung nutzt dieselbe Kante ohne Sprühnebel: Folie in Türkis zieht sich über die Karosserie
    if (active === "lack") wipe.col.value.set(0xb3121e);
    else if (active === "folie") wipe.col.value.set(0x12a69d);
    wipe.amt.value = Math.max(amt.lack, amt.folie);
    wipe.z.value = active === "lack" || active === "folie" ? THREE.MathUtils.lerp(rear - 0.3, front + 0.3, reduced ? 1 : span(t, 0.5, 4.6)) : front + 0.3;
    let toolOn = 0;
    if (active === "lack" && landed && !reduced && t > 0.3 && t < 4.8) {
      nozzle.set(halfW + 0.55, 0.62 + Math.sin(t * 8) * 0.22, wipe.z.value);
      aim.set(-1, -0.15, 0).normalize();
      mist.emit(nozzle, aim, 0.7, 2.6, 300, dt, 0.32);
      toolOn = amt.lack;
      tool.position.copy(nozzle);
      tool.rotation.z = 0.15;
    }
    mist.update(dt, 0.4, 3.2);
    mist.mat.opacity = amt.lack * 0.55;

    // 06 Felge
    const spinTarget = active === "felgen" && landed ? 9 : active === "mechanik" && landed ? 2.5 : 0;
    wheelSpin.v += (spinTarget - wheelSpin.v) * Math.min(1, dt * (reduced ? 99 : 1.4));
    wheelSpin.a += wheelSpin.v * dt;
    for (const w of wheels) w.rotation.x = wheelSpin.a;
    // Rad löst sich, schwebt nach vorn außen, wird dort glanzgedreht
    const off = amt.felgen * (reduced ? 1 : span(t, 0.2, 1.1));
    const wsc = 1 + off * 0.55;
    if (wheelFL) {
      wheelFL.position.copy(wheelBase).add(tmpV.set(0.85 * off, 0.42 * off, 0.35 * off));
      wheelFL.scale.setScalar(wsc);
    }
    const wc = tmpW.copy(wheelPos).add(tmpV.set(0.85 * off, 0.42 * off, 0.35 * off));
    rimRing.position.set(wc.x + 0.13 * wsc, wc.y, wc.z);
    rimRing.scale.setScalar(wsc);
    rimRingMat.opacity = amt.felgen * span(t, 1.0, 1.4) * (0.55 + Math.abs(Math.sin(t * 7)) * 0.45);
    const sa = -t * 4.2;
    spark.position.set(rimRing.position.x + 0.01, wc.y + Math.sin(sa) * rimR * wsc, wc.z + Math.cos(sa) * rimR * wsc);
    spark.material.opacity = amt.felgen * span(t, 1.0, 1.4) * (0.6 + Math.abs(Math.sin(t * 23)) * 0.4);

    // 07 Wäsche: einschäumen (oben → unten), abspülen (vorn → hinten), nass glänzen, funkeln
    const washing = active === "aufbereitung" && landed;
    wash.foam.value = amt.aufbereitung;
    wash.y.value = washing ? THREE.MathUtils.lerp(top + 0.1, -0.05, span(t, 0.3, 1.9)) : -1;
    // Portal fährt von hinten nach vorn über das Auto; dahinter ist der Schaum abgespült
    // endet an der Fahrzeugfront und blendet dort aus (nicht in die Kamera fahren)
    const archZ = THREE.MathUtils.lerp(rear - 1.1, front + 0.05, span(t, 1.9, 5.0));
    wash.rinse.value = washing ? archZ - 0.3 + span(t, 4.4, 5.2) * 0.75 : front + 1;
    const wet = span(t, 2.4, 5.1);
    wash.wet.value = amt.aufbereitung * wet * 0.55;
    if (washing && !reduced && t > 0.25 && t < 2.0) {
      nozzle.set(halfW + 0.6, 1.45, THREE.MathUtils.lerp(front + 0.1, rear - 0.1, span(t, 0.3, 1.9)));
      aim.set(-1, -0.75, 0).normalize();
      foamFx.emit(nozzle, aim, 0.5, 2.2, 170, dt, 0.55);
      toolOn = amt.aufbereitung;
      tool.position.copy(nozzle);
      tool.rotation.z = 0.64;
    } else if (washing && !reduced && t > 1.9 && t < 4.9) {
      // Sprühbalken oben im Portal + seitliche Düsen
      for (let k = 0; k < 3; k++) {
        water.emit(nozzle.set((Math.random() - 0.5) * halfW * 1.8, archTop - 0.12, archZ + 0.25), aim.set(0, -1, 0.15), 0.35, 3.4, 320, dt, 0.42);
        water.emit(nozzle.set(halfW + 0.35, 0.3 + Math.random() * 0.9, archZ), aim.set(-1, -0.15, 0), 0.4, 3.5, 70, dt, 0.25);
      }
    }
    const archOn = washing ? span(t, 1.5, 1.9) * (1 - span(t, 4.55, 5.05)) : 0;
    arch.visible = archOn * amt.aufbereitung > 0.01;
    archMetal.opacity = brushMat.opacity = archOn * amt.aufbereitung;
    archGlass.opacity = archOn * amt.aufbereitung;
    arch.position.z = archZ;
    for (const br of brushes) br.o.rotation.y += dt * (reduced ? 0 : br.axis === "y" ? 9 : 7);
    // Dachbürste folgt grob der Dachlinie: über Motorhaube/Kofferraum tiefer
    if (brushes[2]) brushes[2].o.position.y = THREE.MathUtils.lerp(top + 0.15, top * 0.72 + 0.15, Math.min(1, Math.abs(archZ) / Math.max(0.01, (front - rear) / 2)));
    // Tropfen laufen nach dem Spülen ab
    if (washing && !reduced && t > 2.6 && t < 6.5) water.emit(aim.set(halfW - 0.05, 0.45, THREE.MathUtils.lerp(wash.rinse.value, front, Math.random())), nozzle.set(0, -1, 0), 0.05, 0.4, 40, dt, 0.5);
    water.update(dt, 9, 0.6);
    foamFx.update(dt, 3, 1.5);
    water.mat.opacity = amt.aufbereitung * 0.85;
    foamFx.mat.opacity = amt.aufbereitung * 0.9;
    tool.visible = toolOn > 0.02;
    toolMat.opacity = toolOn;
    scene.environmentRotation.y = amt.aufbereitung * wet * Math.sin(t * 0.6) * 0.9;
    scene.environmentIntensity = 1 + amt.aufbereitung * wet * 0.5;
    const shine = span(t, 5.0, 5.6);
    sparkles.forEach((s, i) => {
      const f = Math.max(0, Math.sin(t * 2.2 + i * 1.9));
      s.material.opacity = amt.aufbereitung * shine * f;
      s.scale.setScalar(0.15 + f * 0.4);
      s.material.rotation = t * 0.6 + i;
    });

    // 08 Übergabe: Band legt sich ums Auto, Schleife springt auf, Schlüssel schwebt, Licht an
    const gift = active === "uebergeben" && landed ? 1 : 0;
    const wrap = reduced ? gift : gift * span(t, 0.2, 1.9);
    bands.forEach((b) => {
      b.m.visible = wrap > 0.005;
      b.m.geometry.setDrawRange(0, Math.floor((b.n / 6) * wrap) * 6);
    });
    bow.scale.setScalar(1.3 * gift * (reduced ? 1 : popIn(span(t, 1.8, 2.4))));
    bow.visible = bow.scale.x > 0.01;
    keyHolder.visible = gift > 0;
    keyHolder.scale.setScalar(3.2 * gift * (reduced ? 1 : popIn(span(t, 2.4, 3.0))));
    keyHolder.position.set(roofTop.x, roofTop.y + 1.2 + Math.sin(t * 1.6) * 0.04, roofTop.z);
    keyHolder.rotation.y = reduced ? 0.6 : t * 0.9;
    const on = amt.uebergeben * (reduced ? 1 : span(t, 2.8, 3.4));
    heads.forEach((s) => (s.material.opacity = on));
    tails.forEach((s) => (s.material.opacity = 0));

    lastT = t;
    renderer.render(scene, camera);
  };

  const loop = () => {
    raf = 0;
    if (!visible) return;
    const now = performance.now();
    const dt = Math.min(1 / 20, (now - last) / 1000);
    last = now;
    frame(dt);
    raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  });
  io.observe(host);
  frame(0);
  onReady();

  return {
    show,
    dispose: () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      scene.traverse((o) => {
        const m = o as T.Mesh;
        if (m.isMesh && m.geometry) m.geometry.dispose();
      });
      meshes.forEach((m) => (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()));
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}

export function AblaufStage({ items, label = "Ablauf", className }: { items: AblaufStep[]; label?: string; className?: string }) {
  const [index, setIndex] = React.useState(0);
  const [state, setState] = React.useState<"idle" | "loading" | "ready" | "fail">("idle");
  const [auto, setAuto] = React.useState(true);
  const reduce = useReducedMotion() ?? false;
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const host = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const api = React.useRef<Api | null>(null);
  const links = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const [inView, setInView] = React.useState(false);

  // Modell erst laden, wenn die Bühne in die Nähe kommt
  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scene = items[index]?.scene ?? "melden";
  const sceneRef = React.useRef(scene);
  React.useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);
  const started = React.useRef(false);
  const alive = React.useRef(true);
  React.useEffect(() => {
    if (!inView || started.current || !host.current || !canvas.current) return;
    started.current = true;
    setState("loading");
    createStage(host.current, canvas.current, reduce, () => alive.current && setState("ready"))
      .then((a) => {
        if (!alive.current) return a?.dispose();
        if (!a) return setState("fail");
        api.current = a;
        a.show(sceneRef.current);
      })
      .catch(() => alive.current && setState("fail"));
  }, [inView, reduce]);

  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  React.useEffect(() => {
    if (scene) api.current?.show(scene);
  }, [scene, state]);

  // Automatisch weiterschalten, bis jemand selbst wählt
  React.useEffect(() => {
    if (!auto || reduce || state !== "ready" || !inView) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % items.length), durOf(scene));
    return () => window.clearTimeout(id);
  }, [auto, reduce, state, inView, index, items.length, scene]);

  /** Zeigen oder Fokussieren führt die Leistung vor, Klick öffnet ihre Seite. */
  const pick = (i: number) => {
    setAuto(false);
    setIndex(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let n = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (index + 1) % items.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = items.length - 1;
    if (n < 0) return;
    e.preventDefault();
    pick(n);
    links.current[n]?.focus();
  };

  return (
    <div className={cn("relative grid w-full items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12", className)}>
      <nav aria-label={label} onKeyDown={onKeyDown} onPointerLeave={(e) => e.pointerType === "mouse" && setAuto(true)} className="-mx-3.5 grid gap-0.5 sm:grid-cols-2 sm:gap-1 lg:-mx-5 lg:flex lg:flex-col lg:gap-0.5">
        {items.map((it, i) => {
          const on = i === index;
          return (
            <Link
              key={it.id}
              ref={(el) => {
                links.current[i] = el;
              }}
              href={it.href}
              onFocus={() => pick(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
              className="group relative flex items-start overflow-hidden rounded-2xl px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fg)/0.4)] lg:px-5 lg:py-3"
            >
              {on && (
                <motion.span
                  layoutId={`${uid}-on`}
                  className="absolute inset-0 rounded-2xl bg-[rgb(var(--fg)/0.06)] ring-1 ring-[rgb(var(--fg)/0.1)]"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              {/* Fortschritt der automatischen Vorführung */}
              {on && auto && state === "ready" && !reduce && (
                <span key={`p-${index}`} aria-hidden className="abl-progress absolute inset-x-4 bottom-1.5 h-px origin-left bg-signal" style={{ animationDuration: `${durOf(it.scene)}ms` }} />
              )}
              <span className="relative flex min-w-0 flex-1 flex-col">
                <span
                  className={cn(
                    "font-wide text-[12.5px] leading-tight font-semibold uppercase transition-colors duration-300 sm:text-[14px] lg:text-[17px] lg:leading-[1.2] xl:text-[19px]",
                    on ? "text-[var(--fg-hi)]" : "text-[rgb(var(--fg)/0.4)] group-hover:text-[rgb(var(--fg)/0.7)]",
                  )}
                >
                  {it.name}
                </span>
                {it.subtitle && (
                  <span className={cn("mt-0.5 hidden truncate text-[13px] transition-colors duration-300 sm:block", on ? "text-[rgb(var(--fg)/0.65)]" : "text-[rgb(var(--fg)/0.35)]")}>
                    {it.subtitle}
                  </span>
                )}
              </span>
              <ArrowUpRight
                aria-hidden
                className={cn("relative ml-3 size-4 shrink-0 self-center transition-[color,transform] duration-300 lg:size-5", on ? "text-signal" : "text-[rgb(var(--fg)/0.3)] group-hover:text-[rgb(var(--fg)/0.7)]")}
              />
            </Link>
          );
        })}
      </nav>

      <div ref={host} className="relative aspect-[4/3] w-full touch-pan-y overflow-hidden rounded-[26px] lg:aspect-[5/4]">
        <canvas ref={canvas} aria-hidden className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", state === "ready" ? "opacity-100" : "opacity-0")} />
        {state !== "ready" && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[rgb(var(--fg)/0.4)] uppercase">
              {state === "fail" ? "3D-Ansicht nicht verfügbar" : "Fahrzeug wird geladen …"}
            </span>
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {items[index] ? `${items[index].name}: ${items[index].subtitle ?? ""}` : ""}
        </p>
      </div>
    </div>
  );
}
