"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealTitle } from "@/components/ui/Motion";

gsap.registerPlugin(ScrollTrigger);

const notes = [
  ["Sourced from people we know", "We buy directly from small farms in Ethiopia, Colombia and Guatemala, and pay above the commodity price for ripe, careful picking."],
  ["Roasted every week", "Beans are roasted in 12 kilo batches and rested for seven days. Anything older than a month leaves the bar."],
  ["Ingredients with short names", "Whole milk from one local dairy, syrups made in our kitchen, and chocolate with 70% cocoa."],
  ["Baristas who stay", "Every barista trains for six weeks before pulling a shot for a guest, and tastes the first espresso of each shift."],
  ["A room built for lingering", "Warm lamps, quiet music and tables set far enough apart to hear the person you came with."],
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="about" tabIndex={-1} className="relative bg-cream text-espresso outline-none">
      <div className="gutter pt-24 pb-14 md:pt-36">
        <RevealTitle lines={["We don't just serve coffee.", "We create moments."]} className="title-lg uppercase" />
      </div>

      <div className="relative h-[62svh] overflow-hidden md:h-[88svh]">
        <div data-parallax className="absolute -inset-y-[9%] inset-x-0">
          <Image src="/images/interior.jpg" alt="A long brass-topped bar under warm pendant lights" fill sizes="100vw" className="object-cover" />
        </div>
      </div>

      <div className="gutter grid gap-12 py-20 md:grid-cols-12 md:py-32">
        <div className="relative aspect-[3/4] overflow-hidden md:sticky md:top-24 md:col-span-5 md:self-start">
          <div data-parallax className="absolute -inset-y-[9%] inset-x-0">
            <Image src="/images/barista.jpg" alt="A barista pouring steamed milk into a latte" fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" />
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          {notes.map(([title, body]) => (
            <article key={title} className="border-t border-mocha/30 py-8 first:border-t-0 first:pt-0">
              <h3 className="title-md">{title}</h3>
              <p className="measure mt-3 text-espresso/85">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
