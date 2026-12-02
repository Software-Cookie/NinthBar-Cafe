"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { productById } from "@/lib/menu";
import { useDevice, useNearViewport } from "@/lib/useDevice";
import { RevealTitle } from "@/components/ui/Motion";

gsap.registerPlugin(ScrollTrigger);

const ProductStage = dynamic(() => import("@/components/three/ProductStage"), { ssr: false });

// To add photos, drop them in public/images and add an entry here.
const tiles = [
  { src: "/images/interior.jpg", alt: "The bar and lounge at dusk", caption: "The room at dusk", cls: "md:col-span-8 aspect-[16/10]", pos: "object-center" },
  { src: "/images/espresso.jpg", alt: "Espresso pouring into a small glass", caption: "A 28-second pull", cls: "md:col-span-4 md:mt-32 aspect-[4/5]", pos: "object-center" },
  { src: "/images/barista.jpg", alt: "A barista pouring latte art", caption: "Poured by hand", cls: "md:col-span-4 aspect-[3/4]", pos: "object-center" },
  { src: "", alt: "", caption: "Dark chocolate tart", cls: "md:col-span-4 md:mt-24 aspect-square bg-espresso", pos: "" },
  { src: "/images/iced.jpg", alt: "Iced coffee with milk and caramel", caption: "Iced, with caramel", cls: "md:col-span-4 md:-mt-12 aspect-[4/5]", pos: "object-center" },
  { src: "/images/interior.jpg", alt: "Lounge seating beside the window", caption: "The corner tables", cls: "md:col-span-7 md:col-start-3 aspect-[16/9]", pos: "object-right scale-[1.7] origin-right" },
];

function TartTile() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref, "5%");
  const device = useDevice();
  return (
    <div ref={ref} className="absolute inset-0">
      {device.ready && device.webgl && near && <ProductStage model={productById("chocolate-tart")!.model} spin={0.25} lite={device.lite} />}
    </div>
  );
}

export default function Gallery() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(14% 8% 14% 8%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: el, start: "top 96%", end: "top 48%", scrub: 0.5 },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="gallery" tabIndex={-1} className="gutter relative bg-espresso py-24 outline-none md:py-36">
      <RevealTitle lines={["Inside Ninth Bar"]} className="title-xl mb-12 md:mb-20" />
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-12">
        {tiles.map((t) => (
          <figure key={t.caption} className={t.cls.split(" ").filter((c) => c.startsWith("md:")).join(" ")}>
            <div data-tile className={`group relative overflow-hidden ${t.cls.split(" ").filter((c) => !c.startsWith("md:")).join(" ")}`}>
              {t.src ? (
                <Image src={t.src} alt={t.alt} fill sizes="(min-width: 768px) 60vw, 100vw" className={`object-cover transition-transform duration-[1.4s] ease-pour group-hover:scale-105 ${t.pos}`} />
              ) : <TartTile />}
            </div>
            <figcaption className="mt-2.5 text-[0.95rem] text-latte">{t.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
