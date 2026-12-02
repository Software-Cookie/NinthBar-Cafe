"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { productById } from "@/lib/menu";
import { money } from "@/lib/site";
import { useShop } from "@/lib/store";
import { useDevice, useNearViewport } from "@/lib/useDevice";
import { MagneticButton } from "@/components/ui/Motion";
import type { Ingredient } from "@/components/three/ProductStage";

gsap.registerPlugin(ScrollTrigger);

const ProductStage = dynamic(() => import("@/components/three/ProductStage"), { ssr: false });

const ads: { id: string; line: string; bg: string; word: string; ingredients: Ingredient[] }[] = [
  { id: "caramel-macchiato", line: "Caramel cooked slowly, until it nearly burns.", word: "Caramel", bg: "radial-gradient(ellipse at 50% 55%, #c98a45 0%, #6e3f1b 46%, #22120a 100%)",
    ingredients: [{ kind: "drop", color: "#9c5613" }, { kind: "bean", color: "#46230f" }] },
  { id: "iced-americano", line: "Two shots, cold water, and ice you can see through.", word: "Ice", bg: "radial-gradient(ellipse at 50% 55%, #6d5444 0%, #2b1b12 50%, #120a06 100%)",
    ingredients: [{ kind: "ice", color: "#f8efe3" }, { kind: "bean", color: "#3a1c0c" }] },
  { id: "mocha-frappe", line: "Dark chocolate and espresso, blended thick.", word: "Cocoa", bg: "radial-gradient(ellipse at 50% 55%, #6a3a20 0%, #331a0d 50%, #140b06 100%)",
    ingredients: [{ kind: "drop", color: "#241006" }, { kind: "bean", color: "#55301a" }] },
];

export default function Signature() {
  const section = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const device = useDevice();
  const near = useNearViewport(section);
  const add = useShop((s) => s.add);
  const openDetail = useShop((s) => s.openDetail);
  const detailOpen = useShop((s) => s.detailId !== null);
  const ad = ads[index];
  const p = productById(ad.id)!;

  useEffect(() => {
    if (!section.current) return;
    const st = ScrollTrigger.create({
      trigger: section.current, start: "top top", end: "bottom bottom",
      onUpdate: (s) => setIndex(Math.min(ads.length - 1, Math.floor(s.progress * ads.length))),
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={section} id="signature" tabIndex={-1} aria-label="Signature drinks" className="relative h-[330svh] outline-none">
      <div className="sticky top-0 h-svh overflow-hidden">
        {ads.map((a, i) => (
          <div key={a.id} className="absolute inset-0 transition-opacity duration-1000" style={{ background: a.bg, opacity: i === index ? 1 : 0 }} />
        ))}

        <AnimatePresence mode="wait">
          <motion.div
            key={ad.word} aria-hidden
            initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 0.16, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 grid place-items-center font-display text-[27vw] leading-none text-cream select-none"
          >
            {ad.word}
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-x-0 top-[6%] bottom-[24%] md:inset-y-0">
          {device.ready && device.webgl && near && !detailOpen && (
            <ProductStage model={p.model} ingredients={ad.ingredients} zoom={0.92} spin={0.45} lite={device.lite} />
          )}
        </div>

        <div className="gutter absolute inset-x-0 bottom-0 flex flex-col gap-4 pb-8 md:flex-row md:items-end md:justify-between md:pb-12">
          <AnimatePresence mode="wait">
            <motion.div key={p.id} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.45 }} className="max-w-xl">
              <h2 className="title-lg">{p.name}</h2>
              <p className="mt-2 text-cream/90 md:text-lg">{ad.line}</p>
            </motion.div>
          </AnimatePresence>
          <div className="flex shrink-0 flex-wrap items-center gap-3 md:pr-14">
            <span className="font-display text-3xl">{money(p.price)}</span>
            <MagneticButton className="btn-solid" onClick={() => add(p.id)}>Add to cart</MagneticButton>
            <MagneticButton onClick={() => openDetail(p.id)}>View drink</MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
