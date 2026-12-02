"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { StoryWorld } from "./StoryWorld";

export default function StoryCanvas({ lite, active }: { lite: boolean; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={lite ? [1, 1.4] : [1, 1.75]}
      camera={{ fov: 35, near: 0.05, far: 60, position: [0, 0.8, 6.6] }}
      gl={{ antialias: !lite, powerPreference: "high-performance", alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-hidden
    >
      <color attach="background" args={["#140b06"]} />
      <Suspense fallback={null}>
        <StoryWorld lite={lite} />
      </Suspense>
    </Canvas>
  );
}
