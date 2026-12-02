"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Send, Trash2, X } from "lucide-react";
import { productById } from "@/lib/menu";
import { money, site } from "@/lib/site";
import { useShop } from "@/lib/store";
import { useDevice } from "@/lib/useDevice";
import { MagneticButton } from "@/components/ui/Motion";
import { pauseScroll } from "@/components/ui/Providers";

const ProductStage = dynamic(() => import("@/components/three/ProductStage"), { ssr: false });
const ease = [0.22, 1, 0.36, 1] as const;

/** Traps Tab inside an open dialog, closes on Escape, and restores focus afterward. */
function useDialog(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    pauseScroll(true);
    const focusables = () => Array.from(ref.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? []);
    const timer = setTimeout(() => focusables()[0]?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener("keydown", onKey);
    return () => { clearTimeout(timer); removeEventListener("keydown", onKey); pauseScroll(false); prev?.focus?.({ preventScroll: true }); };
  }, [open, close]);
  return ref;
}

function ProductDetail() {
  const id = useShop((s) => s.detailId);
  const close = useShop((s) => s.openDetail);
  const add = useShop((s) => s.add);
  const qty = useShop((s) => (id ? s.cart[id] ?? 0 : 0));
  const setCartOpen = useShop((s) => s.setCartOpen);
  const device = useDevice();
  const p = id ? productById(id) : null;
  const ref = useDialog(!!p, () => close(null));

  return (
    <AnimatePresence>
      {p && (
        <motion.div
          ref={ref} role="dialog" aria-modal aria-label={p.name} data-lenis-prevent
          initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.75, ease }}
          className="fixed inset-0 z-[70] overflow-y-auto bg-[radial-gradient(ellipse_at_32%_45%,#6b4023_0%,#24150d_48%,#140b06_100%)]"
        >
          <button onClick={() => close(null)} aria-label="Close product details" className="glass fixed top-4 right-4 z-10 grid size-11 place-items-center rounded-full"><X size={18} /></button>
          <div className="grid min-h-full lg:grid-cols-[1.35fr_1fr]">
            <div className="relative h-[52svh] lg:h-svh">
              {device.ready && device.webgl && <ProductStage model={p.model} zoom={1.18} spin={0.42} lite={device.lite} />}
            </div>
            <div className="gutter flex flex-col justify-center pt-2 pb-12 lg:pl-0">
              <p className="text-gold">{p.category}</p>
              <h2 className="title-lg mt-2">{p.name}</h2>
              <p className="measure mt-5 text-lg text-cream/85">{p.description}</p>
              <dl className="mt-7 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-cream/85">
                <dt className="text-latte">Tastes like</dt><dd>{p.tastes}</dd>
                <dt className="text-latte">Size</dt><dd>{p.size}</dd>
              </dl>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <span className="font-display text-4xl">{money(p.price)}</span>
                <MagneticButton className="btn-solid" onClick={() => add(p.id)}><Plus size={17} /> Add to cart</MagneticButton>
              </div>
              <p aria-live="polite" className="mt-4 min-h-7 text-cream/75">
                {qty > 0 && (
                  <>{qty} in your cart. <button className="text-gold underline underline-offset-4" onClick={() => { close(null); setCartOpen(true); }}>View cart</button></>
                )}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Cart() {
  const open = useShop((s) => s.cartOpen);
  const setOpen = useShop((s) => s.setCartOpen);
  const cart = useShop((s) => s.cart);
  const setQty = useShop((s) => s.setQty);
  const clear = useShop((s) => s.clear);
  const ref = useDialog(open, () => setOpen(false));

  const lines = Object.entries(cart).flatMap(([id, qty]) => {
    const product = productById(id);
    return product ? [{ product, qty }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const message = [`Hi ${site.name}, I'd like to order:`, ...lines.map((l) => `${l.qty} x ${l.product.name}`), `Total: ${money(total)}`].join("\n");

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-[79] bg-black-coffee/70" />
          <motion.aside
            ref={ref} role="dialog" aria-modal aria-label="Your cart" data-lenis-prevent
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.55, ease }}
            className="glass fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="title-md">Your cart</h2>
              <button onClick={() => setOpen(false)} aria-label="Close cart" className="grid size-11 place-items-center rounded-full border border-gold/40"><X size={18} /></button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-start justify-center gap-5">
                <p className="text-lg text-cream/85">Your cart is empty. Add a drink from the menu to start an order.</p>
                <button className="btn-pour" onClick={() => { setOpen(false); document.getElementById("menu")?.scrollIntoView(); }}>Browse the menu</button>
              </div>
            ) : (
              <>
                <ul className="mt-6 flex-1 overflow-y-auto">
                  {lines.map(({ product: p, qty }) => (
                    <li key={p.id} className="flex items-center gap-3 border-b border-mocha/60 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-xl leading-tight">{p.name}</p>
                        <p className="text-cream/70 tabular-nums">{money(p.price * qty)}</p>
                      </div>
                      <div className="flex items-center">
                        <button aria-label={`Remove one ${p.name}`} onClick={() => setQty(p.id, qty - 1)} className="grid size-11 place-items-center">{qty === 1 ? <Trash2 size={16} /> : <Minus size={16} />}</button>
                        <span className="w-5 text-center tabular-nums" aria-label={`Quantity ${qty}`}>{qty}</span>
                        <button aria-label={`Add one ${p.name}`} onClick={() => setQty(p.id, qty + 1)} className="grid size-11 place-items-center"><Plus size={16} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="pt-5">
                  <div className="flex items-baseline justify-between"><span className="text-cream/80">Total</span><span className="font-display text-3xl tabular-nums">{money(total)}</span></div>
                  <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="btn-pour btn-solid mt-4 w-full"><Send size={16} /> Send order on WhatsApp</a>
                  <button onClick={clear} className="mt-2 min-h-11 w-full text-cream/70 underline-offset-4 hover:underline">Clear cart</button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export default function Overlays() {
  return (<><ProductDetail /><Cart /></>);
}
