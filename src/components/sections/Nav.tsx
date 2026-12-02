"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { site } from "@/lib/site";
import { useShop } from "@/lib/store";
import { pauseScroll, scrollToId } from "@/components/ui/Providers";

const links = [
  ["Menu", "menu"], ["Signatures", "signature"], ["Our story", "about"], ["Gallery", "gallery"], ["Visit", "visit"],
] as const;

export default function Nav() {
  const count = useShop((s) => Object.values(s.cart).reduce((a, b) => a + b, 0));
  const setCartOpen = useShop((s) => s.setCartOpen);
  const [open, setOpen] = useState(false);

  useEffect(() => { pauseScroll(open); }, [open]);

  const go = (id: string) => { setOpen(false); pauseScroll(false); scrollToId(id); };

  return (
    <header className="gutter fixed inset-x-0 top-0 z-50 flex h-18 items-center justify-between mix-blend-normal">
      <button onClick={() => go("top")} className="glass min-h-11 rounded-full px-5 font-display text-xl tracking-wide text-cream">{site.name}</button>
      <nav aria-label="Main" className="glass hidden items-center gap-1 rounded-full px-2 py-1.5 lg:flex">
        {links.map(([label, id]) => (
          <button key={id} onClick={() => go(id)} className="rounded-full px-4 py-1.5 text-[0.95rem] text-cream/85 transition-colors hover:bg-cream/10 hover:text-cream">{label}</button>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <button onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`} className="glass relative grid size-11 place-items-center rounded-full">
          <ShoppingBag size={18} />
          {count > 0 && <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-gold text-xs font-semibold text-black-coffee">{count}</span>}
        </button>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="glass grid size-11 place-items-center rounded-full lg:hidden"><Menu size={18} /></button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog" aria-modal aria-label="Site navigation"
            initial={{ clipPath: "circle(0% at 100% 0%)" }} animate={{ clipPath: "circle(150% at 100% 0%)" }} exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="gutter fixed inset-0 z-[60] flex flex-col justify-center gap-2 bg-espresso"
          >
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="glass absolute top-3.5 right-4 grid size-11 place-items-center rounded-full"><X size={18} /></button>
            {links.map(([label, id]) => (
              <button key={id} onClick={() => go(id)} className="py-1 text-left font-display text-5xl text-cream">{label}</button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
