"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { categories, products, type Category } from "@/lib/menu";
import { money } from "@/lib/site";
import { useShop } from "@/lib/store";
import { useDevice, useNearViewport } from "@/lib/useDevice";
import { RevealTitle } from "@/components/ui/Motion";

const ProductStage = dynamic(() => import("@/components/three/ProductStage"), { ssr: false });

export default function MenuSection() {
  const [category, setCategory] = useState<Category>("Hot Coffee");
  const items = useMemo(() => products.filter((p) => p.category === category), [category]);
  const [previewId, setPreviewId] = useState(items[0].id);
  const preview = items.find((p) => p.id === previewId) ?? items[0];
  const add = useShop((s) => s.add);
  const openDetail = useShop((s) => s.openDetail);
  const device = useDevice();
  const stage = useRef<HTMLDivElement>(null);
  const near = useNearViewport(stage);
  const detailOpen = useShop((s) => s.detailId !== null);

  const pick = (c: Category) => {
    setCategory(c);
    setPreviewId(products.find((p) => p.category === c)!.id);
  };

  return (
    <section id="menu" tabIndex={-1} className="gutter relative bg-black-coffee py-24 outline-none md:py-32">
      <RevealTitle lines={["The menu"]} className="title-xl" />

      <div role="tablist" aria-label="Menu categories" className="-mx-4 mt-8 flex gap-1 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        {categories.map((c) => (
          <button
            key={c} role="tab" aria-selected={c === category} onClick={() => pick(c)}
            className={`relative shrink-0 rounded-full px-4 py-2 transition-colors ${c === category ? "text-black-coffee" : "text-cream/75 hover:text-cream"}`}
          >
            {c === category && <motion.span layoutId="menu-tab" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 340, damping: 32 }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
        <div ref={stage} className="relative h-[46svh] min-h-80 lg:sticky lg:top-20 lg:order-2 lg:h-[78svh]">
          <div className="absolute inset-[12%] rounded-full bg-caramel/15 blur-3xl" />
          {device.ready && device.webgl && near && !detailOpen && (
            <ProductStage model={preview.model} lite={device.lite} active />
          )}
          <AnimatePresence mode="wait">
            <motion.div key={preview.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="pointer-events-none absolute inset-x-0 bottom-0 text-center">
              <p className="text-latte">{preview.tastes}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <ul className="lg:order-1">
          {items.map((p) => {
            const on = p.id === preview.id;
            return (
              <li key={p.id} onPointerEnter={() => setPreviewId(p.id)} onFocus={() => setPreviewId(p.id)} className="border-b border-mocha/60">
                <div className="flex items-center gap-3 py-5 md:py-6">
                  <button onClick={() => openDetail(p.id)} className="min-w-0 flex-1 text-left" aria-label={`View ${p.name}`}>
                    <span className={`block font-display text-3xl leading-tight transition-all duration-500 ease-pour md:text-[2.7rem] ${on ? "translate-x-2 text-gold" : "text-cream"}`}>{p.name}</span>
                    <span className="mt-1.5 block max-w-md text-[0.98rem] text-cream/70">{p.description}</span>
                  </button>
                  <span className="shrink-0 text-lg tabular-nums">{money(p.price)}</span>
                  <button onClick={() => add(p.id)} aria-label={`Add ${p.name} to cart`} className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/60 text-gold transition-colors hover:bg-gold hover:text-black-coffee">
                    <Plus size={18} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
