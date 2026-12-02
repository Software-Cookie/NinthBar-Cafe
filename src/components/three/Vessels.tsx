"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Model } from "@/lib/menu";
import {
  coffeeRadius, coffeeY, cupGeometry, GLASS_HEIGHT, glassGeometry, glassLiquidGeometry, handleGeometry, saucerGeometry,
} from "./geometry";
import { coffeeSurfaceMaterial, glassLiquidMaterial, studioEnvironment } from "./materials";

export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const rt = studioEnvironment(gl);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.62 * intensity;
    return () => { scene.environment = null; rt.dispose(); };
  }, [gl, scene, intensity]);
  return (
    <>
      <directionalLight position={[-4, 6, 5]} intensity={2.3 * intensity} color="#ffe0b8" />
      <directionalLight position={[5, 1.5, -4]} intensity={1.5 * intensity} color="#e8a25c" />
      <ambientLight intensity={0.08} color="#ffcf9a" />
    </>
  );
}

export type CupHandle = { group: THREE.Group; setFill: (f: number) => void; setArt: (a: number) => void; tick: (t: number) => void };

export const Cup = forwardRef<CupHandle, { surface?: string; art?: number; saucer?: boolean; fill?: number; dark?: boolean }>(
  function Cup({ surface = "#a8703a", art = 0, saucer = true, fill = 0.96, dark = false }, ref) {
    const group = useRef<THREE.Group>(null!);
    const disc = useRef<THREE.Mesh>(null!);
    const geos = useMemo(() => ({ cup: cupGeometry(), handle: handleGeometry(), saucer: saucerGeometry(), disc: new THREE.CircleGeometry(1, 72) }), []);
    const ceramic = useMemo(
      () => new THREE.MeshPhysicalMaterial({ color: dark ? "#2b1a11" : "#fbf7f0", roughness: dark ? 0.3 : 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }),
      [dark],
    );
    const coffee = useMemo(() => coffeeSurfaceMaterial("#351a0b", surface), [surface]);

    const api = useMemo<Omit<CupHandle, "group">>(() => ({
      setFill: (f) => {
        const d = disc.current;
        if (!d) return;
        d.visible = f > 0.01;
        d.position.y = coffeeY(f);
        const r = coffeeRadius(f);
        d.scale.set(r, r, 1);
      },
      setArt: (a) => { coffee.uniforms.uArt.value = a; },
      tick: (t) => { coffee.uniforms.uTime.value = t; },
    }), [coffee]);

    useImperativeHandle(ref, () => ({ group: group.current, ...api }), [api]);
    useEffect(() => { api.setFill(fill); api.setArt(art); }, [api, fill, art]);
    useEffect(() => () => {
      Object.values(geos).forEach((g) => g.dispose());
      ceramic.dispose();
      coffee.dispose();
    }, [geos, ceramic, coffee]);

    return (
      <group ref={group}>
        <mesh geometry={geos.cup} material={ceramic} />
        <mesh geometry={geos.handle} material={ceramic} />
        {saucer && <mesh geometry={geos.saucer} material={ceramic} position-y={-0.04} />}
        <mesh ref={disc} geometry={geos.disc} material={coffee} rotation-x={-Math.PI / 2} />
      </group>
    );
  },
);

const ICE_SPOTS: [number, number, number][] = [
  [-0.2, 2.02, 0.16], [0.23, 2.08, -0.12], [-0.06, 1.62, -0.22], [0.2, 1.56, 0.2], [-0.25, 1.2, 0.02], [0.1, 0.9, -0.08],
];

export type GlassHandle = {
  group: THREE.Group;
  setFill: (f: number) => void;
  setMix: (m: number) => void;
  setIce: (index: number, drop: number) => void;
  tick: (t: number) => void;
};

export const Glass = forwardRef<GlassHandle, { base: string; swirl: string; foam?: string; ice?: number; fill?: number; mix?: number }>(
  function Glass({ base, swirl, foam, ice = 5, fill = 0.85, mix = 1 }, ref) {
    const group = useRef<THREE.Group>(null!);
    const cubes = useRef<(THREE.Mesh | null)[]>([]);
    const geos = useMemo(() => ({ glass: glassGeometry(), liquid: glassLiquidGeometry(), cube: new RoundedBoxGeometry(0.36, 0.34, 0.36, 3, 0.06) }), []);
    const glassMat = useMemo(
      () => new THREE.MeshPhysicalMaterial({ color: "#fff6ea", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.075, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false }),
      [],
    );
    const iceMat = useMemo(
      () => new THREE.MeshPhysicalMaterial({ color: "#f7ead8", roughness: 0.1, transparent: true, opacity: 0.58, clearcoat: 1, envMapIntensity: 1.8 }),
      [],
    );
    const liquidMat = useMemo(() => glassLiquidMaterial(base, swirl, foam), [base, swirl, foam]);

    const api = useMemo<Omit<GlassHandle, "group">>(() => ({
      setFill: (f) => { liquidMat.uniforms.uFill.value = Math.max(f, 0.0001); },
      setMix: (m) => { liquidMat.uniforms.uMix.value = m; },
      setIce: (i, drop) => {
        const c = cubes.current[i];
        const spot = ICE_SPOTS[i];
        if (!c || !spot) return;
        c.visible = drop > 0.001;
        const fall = 1 - Math.min(drop, 1);
        c.position.set(spot[0], spot[1] + fall * fall * 3.6, spot[2]);
        c.rotation.set(fall * 3.4 + i, fall * 2.6 + i * 1.7, fall * 1.8 + i * 0.6);
      },
      tick: (t) => { liquidMat.uniforms.uTime.value = t; },
    }), [liquidMat]);

    useImperativeHandle(ref, () => ({ group: group.current, ...api }), [api]);
    useEffect(() => {
      api.setFill(fill);
      api.setMix(mix);
      for (let i = 0; i < ICE_SPOTS.length; i++) api.setIce(i, i < ice ? 1 : 0);
    }, [api, fill, mix, ice]);
    useEffect(() => () => {
      Object.values(geos).forEach((g) => g.dispose());
      glassMat.dispose(); iceMat.dispose(); liquidMat.dispose();
    }, [geos, glassMat, iceMat, liquidMat]);

    return (
      <group ref={group}>
        <mesh geometry={geos.liquid} material={liquidMat} position-y={0.18} scale={[0.98, GLASS_HEIGHT - 0.3, 0.98]} renderOrder={1} />
        {ICE_SPOTS.map((_, i) => (
          <mesh key={i} ref={(m) => { cubes.current[i] = m; }} geometry={geos.cube} material={iceMat} renderOrder={2} />
        ))}
        <mesh geometry={geos.glass} material={glassMat} renderOrder={3} />
      </group>
    );
  },
);

function Plate() {
  const geo = useMemo(() => {
    const pts = [[0, 0], [0.95, 0], [1.25, 0.05], [1.62, 0.15], [1.66, 0.18], [1.6, 0.19], [1.2, 0.1], [0.9, 0.06], [0, 0.06]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(40), 72);
  }, []);
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial color="#2a1a12" roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Extruded wedge used for sliced desserts. */
function wedge(radius: number, height: number, angle: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, radius, -angle / 2, angle / 2, false);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 28 });
  g.rotateX(-Math.PI / 2);
  g.translate(-radius * 0.55, 0, 0);
  return g;
}

function Food({ food }: { food: Extract<Model, { kind: "plate" }>["food"] }) {
  const parts = useMemo(() => {
    if (food === "tart") return [
      { g: wedge(1.15, 0.2, 1.05), c: "#6b3c1d", r: 0.7, y: 0.08 },
      { g: wedge(1.06, 0.1, 0.95), c: "#1b0b05", r: 0.12, y: 0.27 },
    ];
    if (food === "cheesecake") return [
      { g: wedge(1.15, 0.52, 1.0), c: "#ecd2a0", r: 0.6, y: 0.08 },
      { g: wedge(1.17, 0.07, 1.0), c: "#3e1d0b", r: 0.42, y: 0.6 },
    ];
    if (food === "tiramisu") {
      const box = (h: number) => new RoundedBoxGeometry(1.5, h, 1.1, 3, 0.03);
      return [
        { g: box(0.16), c: "#5d3519", r: 0.8, y: 0.17 },
        { g: box(0.16), c: "#f2e3c7", r: 0.55, y: 0.33 },
        { g: box(0.16), c: "#5d3519", r: 0.8, y: 0.49 },
        { g: box(0.18), c: "#f2e3c7", r: 0.55, y: 0.66 },
        { g: box(0.035), c: "#2d1508", r: 1, y: 0.77 },
      ];
    }
    if (food === "cookie") {
      const g = new THREE.CylinderGeometry(0.86, 0.92, 0.2, 48, 3);
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const k = 1 + 0.035 * Math.sin(a * 5) + 0.02 * Math.sin(a * 11);
        p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      return [{ g, c: "#a76a33", r: 0.78, y: 0.19 }];
    }
    if (food === "loaf") return [
      { g: new RoundedBoxGeometry(1.7, 0.72, 0.5, 5, 0.16), c: "#b47c42", r: 0.85, y: 0.43 },
      { g: new RoundedBoxGeometry(1.74, 0.13, 0.54, 3, 0.06), c: "#57301a", r: 0.6, y: 0.76 },
    ];
    // Croissant: a tapered, curved tube with visible laminated ridges.
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, 0.13, 0.42), new THREE.Vector3(-0.72, 0.28, -0.12), new THREE.Vector3(0, 0.4, -0.38),
      new THREE.Vector3(0.72, 0.28, -0.12), new THREE.Vector3(1.05, 0.13, 0.42),
    ]);
    const g = new THREE.TubeGeometry(curve, 120, 0.42, 20, false);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const c = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const t = uv.getX(i);
      curve.getPoint(t, c);
      const w = (0.2 + 0.8 * Math.sin(Math.PI * t) ** 0.8) * (1 + 0.1 * Math.abs(Math.sin(t * Math.PI * 9)));
      v.fromBufferAttribute(p, i).sub(c).multiplyScalar(w).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return [{ g, c: "#c98a3f", r: 0.48, y: 0.08 }];
  }, [food]);

  const chips = useMemo(() => {
    if (food !== "cookie") return [];
    return Array.from({ length: 11 }, (_, i) => {
      const a = i * 2.4;
      const r = 0.14 + 0.62 * Math.sqrt(i / 11);
      return [Math.cos(a) * r, 0.3, Math.sin(a) * r] as [number, number, number];
    });
  }, [food]);

  useEffect(() => () => parts.forEach((x) => x.g.dispose()), [parts]);

  return (
    <group>
      {parts.map((x, i) => (
        <mesh key={i} geometry={x.g} position-y={x.y}>
          <meshPhysicalMaterial color={x.c} roughness={x.r} clearcoat={x.r < 0.3 ? 1 : 0.1} />
        </mesh>
      ))}
      {chips.map((pos, i) => (
        <mesh key={i} position={pos} scale={[0.12, 0.05, 0.1]} rotation-y={i}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#1f0d06" roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/** Renders any menu item, turning slowly and leaning toward the pointer. */
export function ProductModel({ model, spin = 0.3 }: { model: Model; spin?: number }) {
  const root = useRef<THREE.Group>(null!);
  const cup = useRef<CupHandle>(null);
  const glass = useRef<GlassHandle>(null);
  const reduced = useMemo(() => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    cup.current?.tick(t);
    glass.current?.tick(t);
    const r = root.current;
    if (!reduced) r.rotation.y += Math.min(dt, 0.05) * spin;
    r.rotation.x = THREE.MathUtils.damp(r.rotation.x, -state.pointer.y * 0.16, 4, dt);
    r.rotation.z = THREE.MathUtils.damp(r.rotation.z, -state.pointer.x * 0.07, 4, dt);
    r.position.y = (model.kind === "glass" ? -1.32 : model.kind === "cup" ? -0.48 : -0.28) + (reduced ? 0 : Math.sin(t * 0.8) * 0.035);
  });

  return (
    <group ref={root} rotation-y={-0.6}>
      {model.kind === "cup" && <Cup ref={cup} surface={model.surface} art={model.art} />}
      {model.kind === "glass" && (
        <Glass ref={glass} base={model.base} swirl={model.swirl} foam={model.foam} ice={model.ice} fill={model.fill} />
      )}
      {model.kind === "plate" && (
        <group rotation-x={0.12}>
          <Plate />
          <Food food={model.food} />
        </group>
      )}
    </group>
  );
}
