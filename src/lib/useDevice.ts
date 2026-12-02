"use client";

import { useEffect, useState } from "react";

export type Device = { ready: boolean; webgl: boolean; reduced: boolean; lite: boolean };

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

/** Decides once, after mount, how much 3D this device should get. */
export function useDevice(): Device {
  const [d, setD] = useState<Device>({ ready: false, webgl: true, reduced: false, lite: false });
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { deviceMemory?: number };
    const update = () =>
      setD({
        ready: true,
        webgl: hasWebGL(),
        reduced: motion.matches,
        lite: innerWidth < 820 || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4,
      });
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  return d;
}

/** Mounts expensive content only while it is near the viewport. */
export function useNearViewport<T extends Element>(ref: React.RefObject<T | null>, margin = "25%") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}
