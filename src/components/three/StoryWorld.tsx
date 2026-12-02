"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { motionState } from "@/lib/store";
import { beanGeometry, coffeeY, ribbonGeometry } from "./geometry";
import {
  backdropMaterial, caramelMaterial, interiorMaterial, pointsMaterial, steamMaterial, streamMaterial,
} from "./materials";
import { Cup, Glass, StudioLights, type CupHandle, type GlassHandle } from "./Vessels";

const clamp = THREE.MathUtils.clamp;
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
const ease = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
const eased = (p: number, a: number, b: number) => ease(seg(p, a, b));
const lerp = THREE.MathUtils.lerp;

type Key = [p: number, pos: [number, number, number], look: [number, number, number]];

// The camera's single continuous take. The pair of keys at 0.16 is the cut hidden inside the coffee.
const CAMERA: Key[] = [
  [0, [0, 2.15, 7.7], [0, 0.34, 0]],
  [0.09, [1.3, 2.3, 6.1], [0, 0.05, 0]],
  [0.158, [0, 1.5, 0.12], [0, 0, 0]],
  [0.162, [0.2, 0.3, 8.2], [0, 0, 0]],
  [0.235, [0.05, 0.05, 2.5], [0, 0, 0]],
  [0.3, [0.5, 0.9, 6.4], [0, 0.5, 0]],
  [0.37, [2.4, 0.3, 6.9], [0.85, -0.1, 0]],
  [0.45, [0.2, 0.25, 6.2], [0.85, -0.65, 0]],
  [0.52, [2.5, 0.75, 3.2], [0, -0.85, 0]],
  [0.595, [-0.4, 2.95, 2.75], [-0.35, -0.8, 0]],
  [0.665, [0.1, 0.9, 6.9], [0, 0, 0]],
  [0.76, [0.4, 0.65, 6.3], [-0.8, 0.05, 0]],
  [0.84, [0.2, 0.55, 8.6], [0, 0.1, -2]],
  [0.93, [-1.1, 0.7, 6.8], [0.3, 0.2, -3]],
  [1, [-0.5, 0.5, 5.6], [0, 0.2, -3]],
];

const COLORS: [number, string, string][] = [
  [0, "#40240f", "#0c0603"],
  [0.15, "#2a170c", "#070302"],
  [0.17, "#170c06", "#060302"],
  [0.3, "#26140a", "#080402"],
  [0.45, "#4e2c14", "#120804"],
  [0.58, "#b57430", "#3f1f0b"],
  [0.67, "#5e3517", "#140a04"],
  [0.78, "#2f1a0d", "#0b0603"],
  [1, "#140b06", "#140b06"],
];

const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
const a3 = new THREE.Vector3();
const b3 = new THREE.Vector3();
const dummy = new THREE.Object3D();
const c1 = new THREE.Color();
const c2 = new THREE.Color();

function seeded(n: number) {
  let s = n * 9301 + 49297;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

function Stream({ mat, r, innerRef, x = 0 }: { mat: THREE.ShaderMaterial; r: number; innerRef: (m: THREE.Mesh | null) => void; x?: number }) {
  const geo = useMemo(() => { const g = new THREE.CylinderGeometry(1, 1, 1, 14, 48, true); g.translate(0, -0.5, 0); return g; }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh ref={innerRef} geometry={geo} material={mat} position-x={x} scale={[r, 1, r]} visible={false} frustumCulled={false} />;
}

function Machine({ innerRef }: { innerRef: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={innerRef} visible={false}>
      <mesh position={[0, 2.35, -0.25]}><boxGeometry args={[3.4, 1.15, 1.5]} /><meshStandardMaterial color="#1b110b" metalness={0.9} roughness={0.34} /></mesh>
      <mesh position={[0, 1.76, -0.2]}><boxGeometry args={[3.42, 0.035, 1.52]} /><meshStandardMaterial color="#e6bd7c" metalness={1} roughness={0.22} /></mesh>
      <mesh position={[0, 1.55, 0]}><cylinderGeometry args={[0.62, 0.62, 0.4, 48]} /><meshStandardMaterial color="#cdb9a2" metalness={1} roughness={0.16} /></mesh>
      <mesh position={[0, 1.27, 0]}><cylinderGeometry args={[0.58, 0.48, 0.3, 48]} /><meshStandardMaterial color="#b8a48d" metalness={1} roughness={0.2} /></mesh>
      <mesh position={[0, 1.27, 1.25]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.09, 0.12, 1.75, 20]} /><meshStandardMaterial color="#160d08" roughness={0.32} /></mesh>
      <mesh position={[0, 1.08, 0]}><cylinderGeometry args={[0.2, 0.11, 0.14, 24]} /><meshStandardMaterial color="#b8a48d" metalness={1} roughness={0.2} /></mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} position={[x, 0.97, 0]} rotation-z={x > 0 ? 0.32 : -0.32}><cylinderGeometry args={[0.055, 0.04, 0.16, 16]} /><meshStandardMaterial color="#d7c3aa" metalness={1} roughness={0.18} /></mesh>
      ))}
    </group>
  );
}

export function StoryWorld({ lite }: { lite: boolean }) {
  const { camera, size, gl, setDpr } = useThree();
  const beanCount = lite ? 26 : 72;
  const dropCount = lite ? 14 : 38;
  const groundCount = lite ? 450 : 1500;
  const dustCount = lite ? 60 : 220;

  const p = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const frames = useRef({ n: 0, t: 0, lowered: false });

  const cup = useRef<CupHandle>(null);
  const glass = useRef<GlassHandle>(null);
  const machine = useRef<THREE.Group>(null);
  const beans = useRef<THREE.InstancedMesh>(null!);
  const drops = useRef<THREE.InstancedMesh>(null!);
  const heroBean = useRef<THREE.Mesh>(null!);
  const ribbon = useRef<THREE.Mesh>(null!);
  const steams = useRef<(THREE.Mesh | null)[]>([]);
  const groundsPts = useRef<THREE.Points>(null!);
  const dust = useRef<THREE.Points>(null!);
  const interior = useRef<THREE.Mesh>(null!);
  const veil = useRef<THREE.Mesh>(null!);
  const shots = useRef<(THREE.Mesh | null)[]>([]);
  const milk = useRef<THREE.Mesh | null>(null);
  const coldPour = useRef<THREE.Mesh | null>(null);

  const photo = useLoader(THREE.TextureLoader, "/images/interior.jpg");
  useEffect(() => { photo.colorSpace = THREE.SRGBColorSpace; photo.needsUpdate = true; }, [photo]);

  const mats = useMemo(() => ({
    backdrop: backdropMaterial(),
    caramel: caramelMaterial(),
    espresso: streamMaterial("#2c1407", "#d98f3f"),
    milk: streamMaterial("#f4e7d3", "#fffaf0"),
    cold: streamMaterial("#3a1c0b", "#c98a45"),
    grounds: pointsMaterial("#4a2813", 26),
    dust: pointsMaterial("#e9b672", 7, true),
    interior: interiorMaterial(photo),
    steam: [steamMaterial(), steamMaterial(), steamMaterial()],
    veil: new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 } },
      transparent: true, depthTest: false, depthWrite: false,
      vertexShader: `void main(){ gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: `uniform float uOpacity; void main(){ gl_FragColor=vec4(.028,.014,.006,uOpacity); }`,
    }),
    bean: new THREE.MeshPhysicalMaterial({ color: "#4d2812", roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.34 }),
    heroBean: new THREE.MeshPhysicalMaterial({ color: "#512a13", roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.26 }),
    drop: new THREE.MeshPhysicalMaterial({ color: "#2f1608", roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 }),
  }), [photo]);

  const geos = useMemo(() => ({
    bean: beanGeometry(lite ? 4 : 6),
    heroBean: beanGeometry(lite ? 16 : 34),
    drop: new THREE.SphereGeometry(1, 16, 12),
    ribbon: ribbonGeometry(),
    plane: new THREE.PlaneGeometry(1, 1),
    full: new THREE.PlaneGeometry(2, 2),
  }), [lite]);

  useEffect(() => () => {
    Object.values(geos).forEach((g) => g.dispose());
    Object.values(mats).forEach((m) => (Array.isArray(m) ? m.forEach((x) => x.dispose()) : m.dispose()));
  }, [geos, mats]);

  const beanData = useMemo(() => {
    const r = seeded(7);
    return Array.from({ length: beanCount }, () => ({
      a: r() * Math.PI * 2, rad: 2.1 + r() * 3.4, y: (r() - 0.5) * 4.6, z: r() * 3 - 1.5, s: 0.09 + r() * 0.14,
      sp: 0.05 + r() * 0.1, rx: r() * 6, ry: r() * 6, rs: 0.2 + r() * 0.5,
    }));
  }, [beanCount]);

  const dropData = useMemo(() => {
    const r = seeded(13);
    return Array.from({ length: dropCount }, () => ({ a: r() * Math.PI * 2, out: 0.8 + r() * 1.25, up: 1 + r() * 1.5, s: 0.018 + r() * 0.05, o: r() }));
  }, [dropCount]);

  const grounds = useMemo(() => {
    const r = seeded(21);
    const pos = new Float32Array(groundCount * 3);
    const dir = new Float32Array(groundCount * 3);
    const sizes = new Float32Array(groundCount);
    for (let i = 0; i < groundCount; i++) {
      const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u), m = 0.5 + r() * 2.4;
      dir[i * 3] = s * Math.cos(th) * m; dir[i * 3 + 1] = u * m; dir[i * 3 + 2] = s * Math.sin(th) * m;
      sizes[i] = 0.35 + r() * 1.1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
    return { g, pos, dir, delay: Array.from({ length: groundCount }, () => r() * 0.45) };
  }, [groundCount]);

  const dustGeo = useMemo(() => {
    const r = seeded(33);
    const pos = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      pos[i * 3] = (r() - 0.5) * 15; pos[i * 3 + 1] = (r() - 0.5) * 9; pos[i * 3 + 2] = (r() - 0.5) * 9;
      sizes[i] = 0.4 + r() * 1.4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return g;
  }, [dustCount]);

  useEffect(() => () => { grounds.g.dispose(); dustGeo.dispose(); }, [grounds, dustGeo]);

  useEffect(() => {
    const px = gl.getPixelRatio() * size.height / 900;
    mats.grounds.uniforms.uPx.value = px;
    mats.dust.uniforms.uPx.value = px;
  }, [gl, size, mats]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;

    // Drop resolution once if the device cannot hold a steady frame rate.
    const f = frames.current;
    if (!f.lowered && t > 2) {
      f.n++; f.t += rawDt;
      if (f.n >= 90) {
        if (f.t / f.n > 1 / 38) { setDpr(Math.max(1, gl.getPixelRatio() * 0.68)); f.lowered = true; }
        f.n = 0; f.t = 0;
      }
    }

    p.current = THREE.MathUtils.damp(p.current, motionState.story, 7, dt);
    const P = p.current;
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, motionState.mx, 3.5, dt);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, motionState.my, 3.5, dt);
    const mx = pointer.current.x, my = pointer.current.y;

    // Camera
    let k = 0;
    while (k < CAMERA.length - 2 && P > CAMERA[k + 1][0]) k++;
    const [p0, pos0, look0] = CAMERA[k];
    const [p1, pos1, look1] = CAMERA[k + 1];
    const u = eased(P, p0, p1);
    camPos.lerpVectors(a3.set(...pos0), b3.set(...pos1), u);
    camLook.lerpVectors(a3.set(...look0), b3.set(...look1), u);
    const portrait = size.width / size.height < 1 ? clamp(1.05 / (size.width / size.height) * 0.72, 1, 1.75) : 1;
    if (portrait > 1) { camPos.x -= camLook.x; camLook.x = 0; }
    camPos.sub(camLook).multiplyScalar(portrait).add(camLook);
    camPos.x += mx * 0.22; camPos.y += my * 0.13;
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // Backdrop colour script
    let c = 0;
    while (c < COLORS.length - 2 && P > COLORS[c + 1][0]) c++;
    const cu = seg(P, COLORS[c][0], COLORS[c + 1][0]);
    mats.backdrop.uniforms.uA.value.copy(c1.set(COLORS[c][1])).lerp(c2.set(COLORS[c + 1][1]), cu);
    mats.backdrop.uniforms.uB.value.copy(c1.set(COLORS[c][2])).lerp(c2.set(COLORS[c + 1][2]), cu);
    mats.backdrop.uniforms.uTime.value = t;
    mats.backdrop.uniforms.uMouse.value.set(mx, my);

    // The dive into the cup: a dark dissolve that hides the one cut.
    mats.veil.uniforms.uOpacity.value = eased(P, 0.142, 0.157) * (1 - eased(P, 0.164, 0.19));
    veil.current.visible = P > 0.14 && P < 0.195;

    // Cup: hero, then back under the machine, then the latte art, then away.
    const cupApi = cup.current;
    if (cupApi) {
      const g = cupApi.group;
      const hero = P < 0.16;
      const brew = P > 0.31 && P < 0.67;
      g.visible = hero || brew;
      if (hero) {
        const float = Math.sin(t * 0.7) * 0.05;
        g.position.set(0, -0.86 + float, 0);
        g.rotation.set(0.1 + my * 0.05 - eased(P, 0.09, 0.15) * 0.1, t * 0.16 + P * 7 + mx * 0.25, Math.sin(t * 0.5) * 0.025);
        g.scale.setScalar(1.08);
        cupApi.setFill(0.92);
        cupApi.setArt(0);
      } else if (brew) {
        const enter = eased(P, 0.31, 0.37);
        const leave = eased(P, 0.6, 0.665);
        g.position.set(-leave * 5.2, lerp(-3.8, -1.35, enter) - leave * 0.45, 0);
        g.rotation.set(0, lerp(1.2, 0.35, enter) + eased(P, 0.46, 0.6) * Math.PI * 0.9 - leave, leave * 0.5);
        g.scale.setScalar(1);
        const espressoFill = eased(P, 0.385, 0.45) * 0.56;
        const milkFill = eased(P, 0.49, 0.565) * 0.38;
        cupApi.setFill(espressoFill + milkFill);
        cupApi.setArt(eased(P, 0.5, 0.585));
      }
      cupApi.tick(t);
    }

    // Machine lowers in, pulls the shot, and rises out.
    const mach = machine.current;
    if (mach) {
      const inn = eased(P, 0.285, 0.345), out = eased(P, 0.462, 0.505);
      mach.visible = inn > 0 && out < 1;
      mach.position.y = lerp(3.8, -0.05, inn) + out * 4;
    }

    // Twin espresso streams
    const shotOn = seg(P, 0.372, 0.388) * (1 - seg(P, 0.446, 0.46));
    const cupTop = -1.35 + coffeeY(eased(P, 0.385, 0.45) * 0.56);
    shots.current.forEach((m, i) => {
      if (!m) return;
      m.visible = shotOn > 0.01 && P < 0.47;
      const top = 0.87;
      const tail = seg(P, 0.446, 0.46) * (top - cupTop);
      m.position.y = top - 0.05 - tail;
      m.scale.y = Math.max(0.001, seg(P, 0.372, 0.39) * (top - cupTop) - tail);
      m.position.x = i === 0 ? -0.19 : 0.19;
      const r = 0.036 * (0.55 + 0.45 * shotOn);
      m.scale.x = r; m.scale.z = r;
    });
    mats.espresso.uniforms.uTime.value = t;

    // Milk stream
    if (milk.current) {
      const on = seg(P, 0.485, 0.5) * (1 - seg(P, 0.562, 0.578));
      milk.current.visible = on > 0.01;
      const top = 1.9;
      const surf = -1.35 + coffeeY(0.56 + eased(P, 0.49, 0.565) * 0.38);
      milk.current.position.set(0.16 + Math.sin(t * 2.1) * 0.05 * on, top, 0);
      milk.current.scale.set(0.055 * on + 0.012, (top - surf) * Math.min(1, seg(P, 0.485, 0.505)), 0.055 * on + 0.012);
      mats.milk.uniforms.uTime.value = t;
    }

    // Glass: ice, cold pour, milk cloud, caramel, then it settles onto the café table.
    const gApi = glass.current;
    if (gApi) {
      const g = gApi.group;
      g.visible = P > 0.595 && P < 0.985;
      if (g.visible) {
        const arrive = eased(P, 0.6, 0.665);
        const toTable = eased(P, 0.785, 0.86);
        const exit = eased(P, 0.925, 0.982);
        g.position.set(lerp(5.5, 0, arrive) + toTable * 2.6, lerp(-1.42, -1.72, toTable) - exit * 3.4, toTable * 1.6);
        g.rotation.y = t * 0.1 + P * 5;
        g.scale.setScalar(lerp(1, 0.8, toTable));
        for (let i = 0; i < 5; i++) gApi.setIce(i, ease(seg(P, 0.655 + i * 0.008, 0.682 + i * 0.008)));
        gApi.setFill(eased(P, 0.695, 0.745) * 0.84);
        gApi.setMix(eased(P, 0.727, 0.795));
        gApi.tick(t);
      }
    }

    if (coldPour.current) {
      const on = seg(P, 0.69, 0.702) * (1 - seg(P, 0.74, 0.752));
      coldPour.current.visible = on > 0.01;
      const top = 3.4;
      const surf = -1.42 + 0.18 + 2.4 * eased(P, 0.695, 0.745) * 0.84;
      coldPour.current.position.set(0.05, top, 0);
      coldPour.current.scale.set(0.07 * on + 0.01, top - surf, 0.07 * on + 0.01);
      mats.cold.uniforms.uTime.value = t;
    }

    // Beans orbit the cup, then fill the dark.
    const beansOn = P < 0.262;
    beans.current.visible = beansOn;
    if (beansOn) {
      const gather = eased(P, 0.17, 0.25);
      for (let i = 0; i < beanCount; i++) {
        const b = beanData[i];
        const ang = b.a + t * b.sp + P * 2;
        const r = b.rad * (1 + gather * 0.5);
        const away = P > 0.162 ? 1 : 0;
        dummy.position.set(Math.cos(ang) * r, b.y + Math.sin(t * b.sp * 3 + b.a) * 0.18, Math.sin(ang) * r * 0.85 + b.z * away - away * 1.5);
        dummy.rotation.set(b.rx + t * b.rs, b.ry + t * b.rs * 0.7, b.rx * 0.5);
        dummy.scale.setScalar(b.s * (1 - eased(P, 0.236, 0.26)));
        dummy.updateMatrix();
        beans.current.setMatrixAt(i, dummy.matrix);
      }
      beans.current.instanceMatrix.needsUpdate = true;
    }

    // The one bean the camera finds, breaking apart into grounds.
    const burst = seg(P, 0.232, 0.262);
    heroBean.current.visible = P > 0.16 && burst < 1;
    if (heroBean.current.visible) {
      const s = lerp(0.42, 0.72, eased(P, 0.17, 0.235)) * (1 - ease(burst));
      heroBean.current.scale.setScalar(s);
      heroBean.current.rotation.set(0.35 + Math.sin(t * 0.3) * 0.08, -0.4 + P * 3 + burst * 2, 0.48);
    }

    const groundsOn = P > 0.232 && P < 0.395;
    groundsPts.current.visible = groundsOn;
    if (groundsOn) {
      const exp = ease(seg(P, 0.232, 0.285));
      for (let i = 0; i < groundCount; i++) {
        const j = i * 3;
        const d = grounds.delay[i];
        const fall = ease(seg(P, 0.292 + d * 0.06, 0.352 + d * 0.06));
        const sx = grounds.dir[j] * exp, sy = grounds.dir[j + 1] * exp, sz = grounds.dir[j + 2] * exp;
        const swirl = fall * 3 + d * 8;
        const rad = (1 - fall) ** 1.4;
        grounds.pos[j] = sx * rad + Math.cos(swirl) * 0.28 * fall * (1 - fall) * 4;
        grounds.pos[j + 1] = lerp(sy + Math.sin(t * 0.7 + d * 20) * 0.04, 1.75, fall);
        grounds.pos[j + 2] = sz * rad + Math.sin(swirl) * 0.28 * fall * (1 - fall) * 4;
      }
      (groundsPts.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      mats.grounds.uniforms.uOpacity.value = seg(P, 0.232, 0.24) * (1 - seg(P, 0.36, 0.392));
    }

    // Slow-motion splash and caramel in the opening shot
    const heroFade = 1 - eased(P, 0.075, 0.135);
    drops.current.visible = heroFade > 0.01;
    if (drops.current.visible) {
      for (let i = 0; i < dropCount; i++) {
        const d = dropData[i];
        const life = (t * 0.075 + d.o) % 1;
        const out = d.out * life;
        const y = 0.26 + d.up * life * 2 - 2.5 * life * life * d.up;
        dummy.position.set(Math.cos(d.a + t * 0.03) * (0.85 + out), y, Math.sin(d.a + t * 0.03) * (0.85 + out));
        const stretch = 1 + Math.abs(1 - 2 * life) * 0.6;
        dummy.scale.set(d.s, d.s * stretch, d.s);
        dummy.scale.multiplyScalar(Math.sin(Math.PI * life) ** 0.5 * heroFade);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        drops.current.setMatrixAt(i, dummy.matrix);
      }
      drops.current.instanceMatrix.needsUpdate = true;
    }

    const heroRibbon = P < 0.13;
    const coldRibbon = P > 0.735 && P < 0.88;
    ribbon.current.visible = heroRibbon || coldRibbon;
    if (ribbon.current.visible) {
      mats.caramel.uniforms.uTime.value = t;
      if (heroRibbon) {
        mats.caramel.uniforms.uReveal.value = 1;
        mats.caramel.uniforms.uOpacity.value = 1 - eased(P, 0.07, 0.125);
        ribbon.current.position.set(0, -0.05, 0);
        ribbon.current.rotation.set(0.14, t * 0.07, -0.12);
        ribbon.current.scale.setScalar(1.12 + P * 2);
      } else {
        mats.caramel.uniforms.uReveal.value = eased(P, 0.738, 0.8);
        mats.caramel.uniforms.uOpacity.value = 1 - eased(P, 0.815, 0.875);
        ribbon.current.position.set(0, 0.02, 0);
        ribbon.current.rotation.set(0.1, -t * 0.06, 0.1);
        ribbon.current.scale.setScalar(0.72);
      }
    }

    // Steam follows whichever hot drink is on screen.
    const steamHero = 1 - eased(P, 0.11, 0.15);
    const steamPour = eased(P, 0.42, 0.47) * (1 - eased(P, 0.595, 0.64));
    const sAmt = Math.max(steamHero, steamPour);
    steams.current.forEach((m, i) => {
      if (!m) return;
      m.visible = sAmt > 0.01 && (P < 0.16 || P > 0.4);
      if (!m.visible) return;
      const base = steamHero > steamPour ? 1.05 : 0.6;
      m.position.set((i - 1) * 0.38, base + 0.08 * i, (i - 1) * 0.1);
      m.quaternion.copy(camera.quaternion);
      const mat = m.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uOpacity.value = (steamHero > steamPour ? sAmt * 0.46 : sAmt * 0.16);
    });

    // Café
    const room = eased(P, 0.775, 0.855) * (1 - eased(P, 0.955, 0.998));
    interior.current.visible = room > 0.002;
    mats.interior.uniforms.uOpacity.value = room;
    mats.interior.uniforms.uTime.value = t;
    mats.interior.uniforms.uMouse.value.set(mx, my);
    mats.interior.uniforms.uZoom.value = lerp(1.0, 1.1, seg(P, 0.78, 1));

    mats.dust.uniforms.uOpacity.value = 0.24 + room * 0.36;
    dust.current.rotation.y = t * 0.012;
    dust.current.position.y = Math.sin(t * 0.12) * 0.2;
  });

  return (
    <>
      <mesh geometry={geos.full} material={mats.backdrop} frustumCulled={false} renderOrder={-100} />
      <StudioLights />

      <mesh ref={interior} geometry={geos.plane} material={mats.interior} position={[0, 0.25, -7]} scale={[22.4, 12.6, 1]} renderOrder={-50} visible={false} />

      <Cup ref={cup} surface="#a8703a" />
      <Machine innerRef={machine} />
      <Glass ref={glass} base="#2c1508" swirl="#f0e0c7" ice={5} fill={0} mix={0} />

      {[0, 1].map((i) => (
        <Stream key={i} mat={mats.espresso} r={0.036} innerRef={(m) => { shots.current[i] = m; }} />
      ))}
      <Stream mat={mats.milk} r={0.06} innerRef={(m) => { milk.current = m; }} />
      <Stream mat={mats.cold} r={0.07} innerRef={(m) => { coldPour.current = m; }} />

      <instancedMesh ref={beans} args={[geos.bean, mats.bean, beanCount]} frustumCulled={false} />
      <instancedMesh ref={drops} args={[geos.drop, mats.drop, dropCount]} frustumCulled={false} />
      <mesh ref={heroBean} geometry={geos.heroBean} material={mats.heroBean} visible={false} />
      <mesh ref={ribbon} geometry={geos.ribbon} material={mats.caramel} frustumCulled={false} />
      <points ref={groundsPts} geometry={grounds.g} material={mats.grounds} visible={false} frustumCulled={false} />
      <points ref={dust} geometry={dustGeo} material={mats.dust} frustumCulled={false} />
      {mats.steam.map((m, i) => (
        <mesh
          key={i}
          ref={(el) => {
            steams.current[i] = el;
            m.uniforms.uSeed.value = i * 3.7;
          }}
          geometry={geos.plane}
          material={m}
          scale={[1.5, 3, 1]}
          renderOrder={10}
        />
      ))}

      <mesh ref={veil} geometry={geos.full} material={mats.veil} frustumCulled={false} renderOrder={100} visible={false} />
    </>
  );
}
