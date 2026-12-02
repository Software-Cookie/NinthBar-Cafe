"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionState, useShop } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 2.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView();
  el.focus?.({ preventScroll: true });
}

export const pauseScroll = (paused: boolean) => (paused ? lenis?.stop() : lenis?.start());

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useShop.persist.rehydrate();

    const onMove = (e: PointerEvent) => {
      motionState.mx = (e.clientX / innerWidth) * 2 - 1;
      motionState.my = -((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener("pointermove", onMove, { passive: true });

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      motionState.page = max > 0 ? scrollY / max : 0;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let tick: ((t: number) => void) | null = null;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const instance = new Lenis({ lerp: 0.095, wheelMultiplier: 0.9, smoothWheel: true });
      lenis = instance;
      instance.on("scroll", ScrollTrigger.update);
      tick = (t) => instance.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return <>{children}</>;
}
