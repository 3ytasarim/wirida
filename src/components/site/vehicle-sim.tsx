"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type * as T from "three";

/*
 * Fahrzeug-Simulator für Leistungs- und Business-Seiten (three.js, Echtzeit-Render).
 * Modell: Mercedes-AMG E63 S (vom Kunden bereitgestellt; OBJ → GLB, Bauteile nach Gruppen,
 * Räder mit Nabe als Drehpunkt, Bremssättel feststehend, meshopt, ohne Texturen: 1,3 MB).
 * Alle Materialien werden zur Laufzeit gesetzt (Lack je Theme, Chrom, Glas, Leuchten).
 *
 * Ablauf: Fahrzeug rollt als Konstruktionsgitter ein → Render-Ebene fährt von hinten nach vorn
 * und „lackiert“ es → Kamera fährt in die Ansicht der Leistung → Messpunkte an den echten
 * Bauteilen (Haube, Räder, Tür, Scheibe …). Horizontal ziehen dreht das Fahrzeug.
 */

type Side = "side" | "up" | "front" | "rear";
type Anchor = { node: string; at: (b: T.Box3, c: T.Vector3) => [number, number, number]; n: Side };
type Hot = { label: string } & Anchor;
/** lights: Scheinwerfer blinken zweimal auf und bleiben dann an (Schleife) – Business-Hero */
type Preset = { az: number; el: number; dist: number; hots: Hot[]; lights?: boolean; sway?: number };

// Koordinaten nach Ausrichtung (Meter): vorn = +x, Kamera-Seite = +z (Beifahrerseite), oben = +y,
// Fahrzeug mittig, Boden y = 0. Räder: Knoten WheelFP/WheelRP (Kamera-Seite).
const fix = (x: number, y: number, z: number) => (): [number, number, number] => [x, y, z];
const A = {
  hood: { node: "Body", at: fix(1.55, 0.93, 0.3), n: "up" },
  wheelF: { node: "WheelFP", at: (b, c) => [c.x, c.y, b.max.z], n: "side" },
  wheelR: { node: "WheelRP", at: (b, c) => [c.x, c.y, b.max.z], n: "side" },
  door: { node: "Body", at: fix(0.05, 0.62, 0.97), n: "side" },
  fender: { node: "WheelFP", at: (b, c) => [c.x - 0.05, b.max.y + 0.12, b.max.z - 0.06], n: "side" },
  quarter: { node: "WheelRP", at: (b, c) => [c.x - 0.3, b.max.y + 0.18, b.max.z - 0.08], n: "side" },
  windshield: { node: "Body", at: fix(0.62, 1.12, 0.3), n: "up" },
  camera: { node: "Body", at: fix(0.3, 1.33, 0), n: "up" },
  window: { node: "Body", at: fix(-0.35, 1.12, 0.78), n: "side" },
  front: { node: "Body", at: fix(2.45, 0.42, 0.42), n: "front" },
  rear: { node: "Body", at: fix(-2.48, 0.78, 0.42), n: "rear" },
  roof: { node: "Body", at: fix(-0.35, 1.45, 0.2), n: "up" },
} satisfies Record<string, Anchor>;

const PRESETS: Record<string, Preset> = {
  "karosserie-lack": {
    az: 0.62, el: 0.2, dist: 8.7,
    hots: [
      { label: "Scheibe", ...A.windshield },
      { label: "Motorhaube", ...A.hood },
      { label: "Stoßfänger", ...A.front },
      { label: "Fahrzeugseite", ...A.door },
      { label: "Dach", ...A.roof },
      { label: "Felge", ...A.wheelF },
      { label: "Heck", ...A.rear },
    ],
  },
  "mechanik-fahrzeugtechnik": {
    az: 0.82, el: 0.26, dist: 8.7,
    hots: [
      { label: "Motor", ...A.hood },
      { label: "Bremsen", ...A.wheelF },
      { label: "Fahrwerk", ...A.wheelR },
      { label: "Kamera/Sensoren", ...A.camera },
      { label: "Klimaanlage", ...A.front },
    ],
  },
  "smart-repair": {
    az: 0.5, el: 0.18, dist: 8.7,
    hots: [
      { label: "Delle", ...A.door },
      { label: "Kratzer", ...A.quarter },
      { label: "Stoßfänger", ...A.front },
      { label: "Innenraum", ...A.window },
    ],
  },
  "felgeninstandsetzung-cnc": {
    az: 0.4, el: 0.1, dist: 7.6,
    hots: [
      { label: "Felge vorn · Diamond Cut", ...A.wheelF },
      { label: "Felge hinten · Lackiert", ...A.wheelR },
    ],
  },
  "fahrzeugaesthetik-werterhaltung": {
    az: 0.7, el: 0.3, dist: 8.7,
    hots: [
      { label: "Keramikversiegelung", ...A.roof },
      { label: "Lackkorrektur", ...A.hood },
      { label: "Innenraum", ...A.window },
      { label: "Felgen", ...A.wheelR },
    ],
  },
  fahrzeugfolierung: {
    az: 0.62, el: 0.24, dist: 8.7,
    hots: [
      { label: "Lackschutzfolie", ...A.front },
      { label: "Motorhaube", ...A.hood },
      { label: "Folierung", ...A.door },
      { label: "Dach", ...A.roof },
    ],
  },
  schadenmanagement: {
    az: 0.32, el: 0.22, dist: 9.1,
    hots: [
      { label: "Front", ...A.front },
      { label: "Flanke", ...A.door },
      { label: "Heck", ...A.rear },
    ],
  },
};
// Business: Front-Dreiviertelansicht, keine Messpunkte, Scheinwerfer-Sequenz
// Business: frontal (Kamera auf +x), nur leichtes Wiegen, damit die Front ruhig bleibt
PRESETS.business = { az: Math.PI / 2, el: 0.1, dist: 7, hots: [], lights: true, sway: 0.05 };
const DEFAULT: Preset = {
  az: 0.6, el: 0.22, dist: 8.7,
  hots: [
    { label: "Technik", ...A.hood },
    { label: "Karosserie", ...A.door },
    { label: "Räder", ...A.wheelR },
  ],
};
const presetFor = (slug: string) => PRESETS[slug] ?? DEFAULT;

const MODEL = "/models/mercedes-e63.glb";
const HEADLIGHT = "RT_Lens_Clear_2_LensFront";

/** Materialrollen nach Bauteilnamen aus dem Modell */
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

export function VehicleSim({ slug, caption, bare }: { slug: string; caption: string; /** ohne HUD/Legende (Seiten-Hero) – Lizenzhinweis bleibt */ bare?: boolean }) {
  const preset = presetFor(slug);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const angle = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "ready" | "fail">("idle");

  useEffect(() => {
    const host = stage.current, cv = canvas.current;
    if (!host || !cv) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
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
        setState("fail");
        return;
      }
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const coarse = matchMedia("(pointer: coarse)").matches;
      renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.75 : 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.localClippingEnabled = true;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 1.05;
      const camera = new THREE.PerspectiveCamera(24, 2, 0.1, 100);

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync(MODEL);
      if (disposed) { renderer.dispose(); return; }

      // Modell ausrichten: Front +x, auf den Boden, mittig
      const model = gltf.scene;
      // Modell: Front −z → nach +x drehen
      model.rotation.y = -Math.PI / 2;
      model.updateMatrixWorld(true);
      const box0 = new THREE.Box3().setFromObject(model);
      model.position.set(-(box0.min.x + box0.max.x) / 2, -box0.min.y, -(box0.min.z + box0.max.z) / 2);
      const car = new THREE.Group();
      car.add(model);
      scene.add(car);
      car.updateMatrixWorld(true);
      const LEN = box0.max.x - box0.min.x;

      // Materialien: Lack + Zweifarb-Akzent selbst setzen, Clipping überall
      const clipSolid = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -50);
      const clipWire = new THREE.Plane(new THREE.Vector3(1, 0, 0), 50);
      const mats = new Set<T.Material>();
      const paint1: T.MeshPhysicalMaterial[] = [], paint2: T.MeshPhysicalMaterial[] = [];
      const meshes: T.Mesh[] = [];
      const heads: T.MeshPhysicalMaterial[] = [];
      const matCache = new Map<string, T.MeshPhysicalMaterial>();
      model.traverse((o) => {
        const m = o as T.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.receiveShadow = true;
        meshes.push(m);
        // GLTF-Standardmaterial durch Physical ersetzen (Klarlack, Glas, Leuchten)
        const src = m.material as T.Material;
        const role = roleOf(src.name);
        let p = matCache.get(src.name);
        if (!p) {
          // OBJ-Export hat teils gedrehte Flächen → beidseitig rendern
          p = new THREE.MeshPhysicalMaterial({ name: src.name, side: THREE.DoubleSide });
          matCache.set(src.name, p);
          mats.add(p);
          switch (role) {
            case "paint": Object.assign(p, { metalness: 0.9, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03 }); paint1.push(p); break;
            case "gloss": Object.assign(p, { metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }); paint2.push(p); break;
            case "glass": Object.assign(p, { metalness: 0, roughness: 0.03, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false }); p.color.set(0x0d0f12); break;
            case "head": Object.assign(p, { metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1, emissiveIntensity: 0 }); p.color.set(0xdfe6ee); p.emissive.set(0xeef4ff); heads.push(p); break;
            case "tail": Object.assign(p, { metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.9, clearcoat: 1, emissiveIntensity: 0.12 }); p.color.set(0x5a080b); p.emissive.set(0xff1a1a); break;
            case "mirror": Object.assign(p, { metalness: 1, roughness: 0.02 }); p.color.set(0xe8eaee); break;
            case "chrome": Object.assign(p, { metalness: 1, roughness: 0.1 }); p.color.set(0xd6d9de); break;
            case "darkmetal": Object.assign(p, { metalness: 0.8, roughness: 0.3 }); p.color.set(0x2a2c31); break;
            case "red": Object.assign(p, { metalness: 0.8, roughness: 0.25 }); p.color.set(0x6d1416); break;
            case "tire": Object.assign(p, { metalness: 0, roughness: 0.88 }); p.color.set(0x141517); break;
            case "rotor": Object.assign(p, { metalness: 0.85, roughness: 0.42 }); p.color.set(0x70747a); break;
            case "caliper": Object.assign(p, { metalness: 0.6, roughness: 0.35 }); p.color.set(0x8a9098); break;
            case "interior": Object.assign(p, { metalness: 0, roughness: 0.75 }); p.color.set(0x1b1c1f); break;
            default: Object.assign(p, { metalness: 0.1, roughness: 0.55 }); p.color.set(0x121316);
          }
        }
        src.dispose();
        m.material = p;
        if (role === "glass" || role === "head" || role === "tail") m.castShadow = false;
      });
      mats.forEach((mm) => (mm.clippingPlanes = [clipSolid]));

      // Render-Naht statt flacher Scan-Fläche: eine Lichtkante läuft direkt über die Karosserie
      // (Shader-Band an der Clip-Position), dahinter ein kurz nachglühender Schimmer; vor der
      // Naht laden sich die Konstruktionslinien auf. Kein Rechteck, nur Licht auf der Form.
      const seam = { x: { value: -50 }, amt: { value: 0 }, col: { value: new THREE.Color(0xdfeaff) } };
      const addSeam = (mat: T.Material, wire: boolean) => {
        mat.onBeforeCompile = (sh) => {
          sh.uniforms.uSeamX = seam.x;
          sh.uniforms.uSeamAmt = seam.amt;
          sh.uniforms.uSeamCol = seam.col;
          sh.vertexShader = "varying float vSeamX;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvSeamX = (modelMatrix * vec4(transformed, 1.0)).x;");
          const glow = wire
            ? "float sd = vSeamX - uSeamX; float sg = (sd > 0.0 ? exp(-sd / 0.32) : 0.0) * uSeamAmt; gl_FragColor.rgb = mix(gl_FragColor.rgb, uSeamCol, clamp(sg, 0.0, 1.0)); gl_FragColor.a = min(1.0, gl_FragColor.a + sg * 0.9);"
            : "float sd = vSeamX - uSeamX; float sg = (exp(-pow(sd / 0.035, 2.0)) * 1.6 + (sd < 0.0 ? exp(sd / 0.28) * 0.22 : 0.0)) * uSeamAmt; gl_FragColor.rgb += uSeamCol * sg;";
          sh.fragmentShader = "uniform float uSeamX;\nuniform float uSeamAmt;\nuniform vec3 uSeamCol;\nvarying float vSeamX;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", "#include <opaque_fragment>\n" + glow);
        };
        mat.customProgramCacheKey = () => (wire ? "seam-w" : "seam-s");
      };
      mats.forEach((mm) => addSeam(mm, false));

      // Konstruktionsgitter aus den Bauteilkanten
      const wireM = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, clippingPlanes: [clipWire] });
      addSeam(wireM, true);
      const wireGroup = new THREE.Group();
      const inv = new THREE.Matrix4().copy(car.matrixWorld).invert();
      meshes.forEach((m) => {
        if (/Interior/.test((m.material as T.Material).name)) return;
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), wireM);
        m.updateWorldMatrix(true, false);
        e.applyMatrix4(inv.clone().multiply(m.matrixWorld));
        wireGroup.add(e);
      });
      car.add(wireGroup);

      // Räder (Reifen, Felge, Scheibe drehen; Sattel steht)
      // Drehachse = x-Achse des Rad-Knotens, im lokalen Raum jedes Teils
      const spinParts: { o: T.Object3D; base: T.Quaternion; axis: T.Vector3 }[] = [];
      // Räder: Knoten „Wheel??Spin“ drehen um die Querachse (Modell-x), Sättel stehen
      model.traverse((o) => {
        if (!/^Wheel[FR][DP]Spin$/.test(o.name)) return;
        const base = o.quaternion.clone();
        spinParts.push({ o, base, axis: new THREE.Vector3(1, 0, 0).applyQuaternion(base.clone().invert()) });
      });
      const qSpin = new THREE.Quaternion();
      const rearWheel = model.getObjectByName("WheelRP");
      const wheelBox = rearWheel ? new THREE.Box3().setFromObject(rearWheel) : null;
      const WR = wheelBox ? (wheelBox.max.y - wheelBox.min.y) / 2 : 0.38;

      // Messpunkte an echten Bauteilen
      const hotV = preset.hots.map((h) => {
        const obj = model.getObjectByName(h.node);
        const b = obj ? new THREE.Box3().setFromObject(obj) : new THREE.Box3(new THREE.Vector3(), new THREE.Vector3());
        const c = b.getCenter(new THREE.Vector3());
        return new THREE.Vector3(...h.at(b, c));
      });
      const NV: Record<Side, T.Vector3> = { side: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0), front: new THREE.Vector3(1, 0, 0), rear: new THREE.Vector3(-1, 0, 0) };
      const hotN = preset.hots.map((h) => NV[h.n]);

      // Licht + Boden
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(1.5, 8, 2.5);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3, bottom: -3, near: 1, far: 20 });
      key.shadow.radius = 5;
      key.shadow.bias = -0.0003;
      key.shadow.normalBias = 0.02;
      scene.add(key, key.target);
      const rimL = new THREE.DirectionalLight(0xffffff, 0.8);
      rimL.position.set(-6, 3, -4);
      scene.add(rimL);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.45 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);
      const c2 = document.createElement("canvas");
      c2.width = c2.height = 128;
      const ctx = c2.getContext("2d")!;
      const grd = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
      grd.addColorStop(0, "rgba(0,0,0,0.9)");
      grd.addColorStop(0.55, "rgba(0,0,0,0.45)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 128, 128);
      const aoTex = new THREE.CanvasTexture(c2);
      const ao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }));
      ao.rotation.x = -Math.PI / 2;
      ao.position.y = 0.003;
      ao.scale.set(LEN * 1.15, 2.6, 1);
      car.add(ao);
      // Lichtkante der Render-Ebene

      // Scheinwerfer: Leuchtmaterial + additive Lichthöfe + Lichtkegel auf dem Boden
      // dark: additives Licht; light: normales Blending mit kühlem Blau-Ton (additiv verschwindet auf Weiß)
      const glowParts: { m: T.SpriteMaterial | T.MeshBasicMaterial; k: number; kl: number; dark: number; lite: number }[] = [];
      let glowGain = 1;
      const extraTex: T.Texture[] = [];
      let headOn: (v: number) => void = () => {};
      if (preset.lights) {
        const radial = (stops: [number, string][]) => {
          const c = document.createElement("canvas");
          c.width = c.height = 256;
          const g = c.getContext("2d")!;
          const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
          stops.forEach(([o, col]) => gr.addColorStop(o, col));
          g.fillStyle = gr;
          g.fillRect(0, 0, 256, 256);
          return new THREE.CanvasTexture(c);
        };
        const haloTex = radial([[0, "rgba(255,255,255,1)"], [0.08, "rgba(235,243,255,0.85)"], [0.3, "rgba(190,215,255,0.22)"], [1, "rgba(160,190,255,0)"]]);
        const poolTex = radial([[0, "rgba(220,232,255,0.55)"], [0.45, "rgba(200,220,255,0.18)"], [1, "rgba(200,220,255,0)"]]);
        extraTex.push(haloTex, poolTex);
        // Lampenmitte je Seite aus den Vertices der Scheinwerfer-Meshes (Fahrzeugmitte z = 0)
        const sides = { [-1]: new THREE.Box3(), [1]: new THREE.Box3() } as Record<number, T.Box3>;
        const v3 = new THREE.Vector3();
        meshes.forEach((m) => {
          const ms = Array.isArray(m.material) ? m.material : [m.material];
          if (!ms.some((x) => x.name === HEADLIGHT)) return;
          const pos = m.geometry.getAttribute("position");
          m.updateWorldMatrix(true, false);
          for (let k = 0; k < pos.count; k++) {
            v3.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
            sides[v3.z < 0 ? -1 : 1].expandByPoint(v3);
          }
        });
        let hb = new THREE.Box3().union(sides[-1]).union(sides[1]);
        if (hb.isEmpty()) hb = new THREE.Box3(new THREE.Vector3(2, 0.6, -0.6), new THREE.Vector3(2.1, 0.7, 0.6));
        ([-1, 1] as const).forEach((sd) => {
          const sb = sides[sd].isEmpty() ? hb : sides[sd];
          const c = sb.getCenter(new THREE.Vector3());
          const pos = new THREE.Vector3(sb.max.x - 0.02, c.y, sides[sd].isEmpty() ? sd * 0.55 : c.z);
          const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
          halo.position.copy(pos);
          halo.scale.setScalar(0.9);
          car.add(halo);
          glowParts.push({ m: halo.material, k: 1, kl: 0.95, dark: 0xffffff, lite: 0xa9c6ff });
          const streak = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xdfe9ff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
          streak.position.copy(pos);
          streak.scale.set(2.6, 0.12, 1);
          car.add(streak);
          glowParts.push({ m: streak.material, k: 0.55, kl: 0.6, dark: 0xdfe9ff, lite: 0x7fa6f5 });
        });
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(hb.max.x + 1.15, 0.006, 0);
        pool.scale.set(2.9, 2.5, 1);
        car.add(pool);
        glowParts.push({ m: pool.material as T.MeshBasicMaterial, k: 0.9, kl: 0.75, dark: 0xffffff, lite: 0x86aef8 });
        headOn = (v) => {
          heads.forEach((h) => (h.emissiveIntensity = v * 7 * glowGain));
          const light = glowGain > 1;
          glowParts.forEach((g) => (g.m.opacity = v * (light ? g.kl : g.k)));
        };
      }

      const applyTheme = () => {
        const light = document.documentElement.dataset.theme === "light";
        paint1.forEach((p) => p.color.set(light ? 0x34383e : 0x8f959c));
        paint2.forEach((p) => p.color.set(light ? 0x0b0c0e : 0x16171a));
        wireM.color.set(light ? 0x1b1d21 : 0xffffff);
        seam.col.value.set(light ? 0x8fb4ff : 0xdfeaff);
        (floor.material as T.ShadowMaterial).opacity = light ? 0.25 : 0.55;
        (ao.material as T.MeshBasicMaterial).opacity = light ? 0.5 : 0.95;
        glowGain = light ? 1.6 : 1;
        glowParts.forEach((g) => {
          g.m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
          g.m.color.set(light ? g.lite : g.dark);
          g.m.needsUpdate = true;
        });
      };
      applyTheme();
      const mo = new MutationObserver(applyTheme);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      let W = 1, H = 1;
      const resize = () => {
        const r = host.getBoundingClientRect();
        W = Math.max(1, r.width);
        H = Math.max(1, r.height);
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      // Ziehen dreht (nur horizontal, vertikales Scrollen bleibt frei)
      let dragAz = 0, dragV = 0, dragging = false, lastX = 0, idleT = 0;
      const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; cv.setPointerCapture(e.pointerId); host.dataset.drag = "1"; };
      const move = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        dragV = (dx / W) * 4;
        dragAz += dragV;
        idleT = 0;
      };
      const up = () => { dragging = false; delete host.dataset.drag; };
      cv.addEventListener("pointerdown", down);
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", up);
      cv.addEventListener("pointercancel", up);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(host);

      const tmp = new THREE.Vector3(), camDir = new THREE.Vector3(), target = new THREE.Vector3(0, 0.5, 0);
      const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
      const easeIO = (t: number) => { t = Math.min(1, Math.max(0, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      const ROLL = 2.6, DIST = 2.8;
      const t0 = performance.now();
      let raf = 0, last = t0, rot = 0;
      setState("ready");

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) { last = now; return; }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = reduced ? 99 : (now - t0) / 1000;

        // 1 · einrollen
        const carX = -DIST * (1 - ease(t / ROLL));
        car.position.x = carX;
        const vel = t < ROLL ? (DIST * 3 * Math.pow(1 - t / ROLL, 2)) / ROLL : 0;
        rot += (vel * dt) / WR;
        spinParts.forEach((p) => p.o.quaternion.copy(p.base).multiply(qSpin.setFromAxisAngle(p.axis, rot)));

        // 2 · Render-Durchlauf (hinten → vorn)
        const S0 = 1.5, SD = 1.6;
        const sw = easeIO((t - S0) / SD);
        const sx = carX - LEN / 2 - 0.25 + (LEN + 0.5) * sw;
        clipSolid.constant = t < S0 ? -50 : sw >= 1 ? 50 : sx;
        clipWire.constant = t < S0 ? 50 : sw >= 1 ? -50 : -sx;
        wireM.opacity = Math.min(0.5, t * 0.9);
        wireGroup.visible = sw < 1;
        seam.x.value = sx;
        seam.amt.value = sw > 0 && sw < 1 ? Math.min(1, Math.sin(sw * Math.PI) * 1.6) : 0;

        // 3 · Kamera
        if (!dragging) { dragV *= 0.94; dragAz += dragV; idleT += dt; }
        const intro = ease((t - 0.3) / 3.6);
        const swayIn = Math.min(1, Math.max(0, (t - 4) / 2)) * Math.min(1, idleT / 2.5);
        const sway = Math.sin((t - 4) * 0.2) * (preset.sway ?? 0.2) * swayIn;
        const az = 0.06 + (preset.az - 0.06) * intro + dragAz + sway;
        const el = 0.07 + (preset.el - 0.07) * intro;
        const narrow = W / H < 1.6 ? 1.28 : W / H < 2 ? 1.12 : 1;
        const dist = preset.dist * narrow * (1.1 - 0.1 * intro);
        camera.position.set(Math.sin(az) * Math.cos(el) * dist, 0.5 + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
        camera.lookAt(target);

        // 4 · Scheinwerfer: alle 8 s zweimal aufblinken, dann an, dann sanft aus
        if (preset.lights) {
          const lt = reduced ? 2 : t - 4.6;
          let v = 0;
          if (lt > 0) {
            const c = lt % 8;
            if (c < 0.6) v = c < 0.13 || (c > 0.27 && c < 0.4) ? 1 : 0.06;
            else if (c < 6.6) v = Math.min(1, 0.06 + (c - 0.6) * 6) * (0.97 + 0.03 * Math.sin(c * 30));
            else v = Math.max(0, 1 - (c - 6.6) / 0.9);
            if (reduced) v = 1;
          }
          headOn(v);
        }

        renderer.render(scene, camera);

        // 5 · Messpunkte
        camera.getWorldDirection(camDir);
        const showT = t - 3.4;
        preset.hots.forEach((_, i) => {
          const el2 = tags.current[i];
          if (!el2) return;
          tmp.copy(hotV[i]).add(car.position).project(camera);
          const facing = -hotN[i].dot(camDir);
          const vis = Math.max(0, Math.min(1, (facing + 0.08) * 5)) * Math.max(0, Math.min(1, (showT - i * 0.18) * 3));
          el2.style.transform = `translate3d(${((tmp.x + 1) / 2) * W}px, ${((1 - tmp.y) / 2) * H}px, 0)`;
          el2.style.opacity = vis.toFixed(3);
        });
        if (angle.current) {
          const deg = Math.round((((az * 180) / Math.PI) % 360 + 360) % 360);
          angle.current.textContent = String(deg).padStart(3, "0");
        }
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        mo.disconnect();
        cv.removeEventListener("pointerdown", down);
        cv.removeEventListener("pointermove", move);
        cv.removeEventListener("pointerup", up);
        cv.removeEventListener("pointercancel", up);
        scene.traverse((o) => (o as T.Mesh).geometry?.dispose());
        mats.forEach((mm) => mm.dispose());
        [wireM, floor.material as T.Material, ao.material as T.Material].forEach((mm) => mm.dispose());
        aoTex.dispose();
        extraTex.forEach((x) => x.dispose());
        glowParts.forEach((g) => g.m.dispose());
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    })().catch(() => setState("fail"));

    return () => {
      disposed = true;
      cleanup();
    };
  }, [preset]);

  return (
    <figure className={bare ? "vs vs-bare" : "vs"} data-state={state}>
      <div ref={stage} className="vs-stage relative">
        <canvas ref={canvas} className="vs-canvas absolute inset-0 size-full" role="img" aria-label={`3D-Fahrzeugmodell – ${caption}`} />
        <span aria-hidden className="vs-load">
          <span />
        </span>
        {preset.hots.map((h, i) => (
          <span key={h.label} ref={(el) => { tags.current[i] = el; }} aria-hidden className="vs-hot">
            <span className="vs-dot">
              <span className="vs-n">{i + 1}</span>
            </span>
            <span className="vs-tag">
              <b>{String(i + 1).padStart(2, "0")}</b>
              {h.label}
            </span>
          </span>
        ))}
        <span aria-hidden className="vs-hud vs-hud-l">
          <span className="vs-drag">Zum Drehen ziehen</span>
        </span>
        <span aria-hidden className="vs-hud vs-hud-r">
          Blickwinkel <b ref={angle}>000</b>°
        </span>
      </div>
      <figcaption className="vs-cap">
        <ol className="vs-legend">
          {preset.hots.map((h, i) => (
            <li key={h.label} style={{ "--i": i } as CSSProperties}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              {h.label}
            </li>
          ))}
        </ol>
        <span className="vs-abb">{caption}</span>
      </figcaption>
    </figure>
  );
}
