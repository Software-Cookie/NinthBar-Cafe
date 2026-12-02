"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionState } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

/** Button that leans toward the pointer. Disabled on touch and for reduced motion. */
export function MagneticButton({ className = "", children, ...props }: ComponentProps<"button">) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.28);
      y((e.clientY - r.top - r.height / 2) * 0.28);
    };
    const leave = () => { x(0); y(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return <button ref={ref} className={`btn-pour ${className}`} {...props}>{children}</button>;
}

/** Headline whose lines rise out of a mask once, when scrolled into view. */
export function RevealTitle({ lines, as: Tag = "h2", className = "" }: { lines: string[]; as?: "h1" | "h2"; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll(".reveal-line > span"), {
        yPercent: 108, duration: 1.25, ease: "power4.out", stagger: 0.11,
        scrollTrigger: { trigger: el, start: "top 84%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <Tag ref={ref} className={className} aria-label={lines.join(" ")}>
      {lines.map((l) => <span key={l} className="reveal-line" aria-hidden><span>{l}</span></span>)}
    </Tag>
  );
}

/** Progress indicator: a shot glass that fills with espresso as you scroll. */
export function ShotGauge() {
  const fill = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let last = -1;
    const update = () => {
      const p = motionState.page;
      if (Math.abs(p - last) < 0.0008) return;
      last = p;
      if (fill.current) fill.current.style.transform = `scaleY(${p})`;
      if (label.current) label.current.textContent = `${Math.round(p * 36)} ml`;
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed right-4 bottom-5 z-40 hidden flex-col items-center gap-1.5 md:flex">
      <div className="relative h-24 w-9 bg-gold/70" style={{ clipPath: "polygon(0 0, 100% 0, 86% 100%, 14% 100%)" }}>
        <div className="absolute inset-[1.5px] overflow-hidden bg-black-coffee" style={{ clipPath: "polygon(0 0, 100% 0, 86% 100%, 14% 100%)" }}>
          <div ref={fill} className="absolute inset-0 origin-bottom" style={{ transform: "scaleY(0)", background: "linear-gradient(to top, #2a1408 0%, #552c13 62%, #a8703a 90%, #e6bd7c 100%)" }} />
        </div>
      </div>
      <span ref={label} className="text-xs tabular-nums text-latte">0 ml</span>
    </div>
  );
}
