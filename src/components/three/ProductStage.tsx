"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Model } from "@/lib/menu";
import { beanGeometry } from "./geometry";
import { ProductModel, StudioLights } from "./Vessels";

export type Ingredient = { kind: "bean" | "ice" | "drop"; color: string };

function Floaters({ items }: { items: Ingredient[] }) {
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const geos = useMemo(() => ({ bean: beanGeometry(5), ice: new THREE.BoxGeometry(1, 1, 1), drop: new THREE.SphereGeometry(1, 14, 10) }), []);
  const data = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    a: (i / 12) * Math.PI * 2 + i * 0.37, r: 1.9 + (i % 4) * 0.34, y: Math.sin(i * 2.4) * 1.5, s: 0.08 + (i % 3) * 0.045, sp: 0.1 + (i % 5) * 0.025,
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((_, m) => {
      const mesh = refs.current[m];
      if (!mesh) return;
      for (let i = 0; i < 12; i++) {
        const d = data[i];
        const ang = d.a + m * 0.7 + t * d.sp;
        dummy.position.set(Math.cos(ang) * d.r, d.y + Math.sin(t * 0.55 + i) * 0.14 + m * 0.18, Math.sin(ang) * d.r * 0.7);
        dummy.rotation.set(t * 0.3 + i, t * 0.22 + i * 2, i);
        const k = items[m].kind;
        dummy.scale.setScalar(d.s * (k === "ice" ? 1.7 : k === "drop" ? 0.42 : 1));
        if (k === "drop") { dummy.rotation.set(0, 0, 0); dummy.scale.y *= 1.7; }
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <>
      {items.map((it, i) => (
        <instancedMesh key={`${it.kind}-${it.color}`} ref={(m) => { refs.current[i] = m; }} args={[geos[it.kind], undefined, 12]} frustumCulled={false}>
          <meshPhysicalMaterial
            color={it.color}
            roughness={it.kind === "bean" ? 0.42 : 0.08}
            clearcoat={1}
            transparent={it.kind === "ice"}
            opacity={it.kind === "ice" ? 0.6 : 1}
          />
        </instancedMesh>
      ))}
    </>
  );
}

const distance = (m: Model) => (m.kind === "glass" ? 7.6 : m.kind === "cup" ? 6.9 : 6.8);

export default function ProductStage({ model, active = true, ingredients, zoom = 1, spin = 0.32, lite = false }: {
  model: Model; active?: boolean; ingredients?: Ingredient[]; zoom?: number; spin?: number; lite?: boolean;
}) {
  const z = distance(model) / zoom;
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={lite ? [1, 1.4] : [1, 1.75]}
      camera={{ fov: 30, position: [0, model.kind === "plate" ? 1.9 : model.kind === "cup" ? 2.7 : 1, z], near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, stencil: false }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, 0.05, 0);
      }}
      aria-hidden
    >
      <Suspense fallback={null}>
        <StudioLights />
        <ProductModel key={JSON.stringify(model)} model={model} spin={spin} />
        {ingredients && !lite && <Floaters items={ingredients} />}
      </Suspense>
    </Canvas>
  );
}
