"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { motionState } from "@/lib/store";
import { useDevice, useNearViewport } from "@/lib/useDevice";
import { MagneticButton } from "@/components/ui/Motion";
import { scrollToId } from "@/components/ui/Providers";

gsap.registerPlugin(ScrollTrigger);

const StoryCanvas = dynamic(() => import("@/components/three/StoryCanvas"), { ssr: false });

type Chapter = { from: number; to: number; title: string; body: string; place: string; image: string };

const chapters: Chapter[] = [
  { from: 0.175, to: 0.262, title: "It starts with one bean", body: "Picked ripe at altitude, then roasted in small batches until the sugars turn to caramel.", place: "items-end justify-start text-left", image: "/images/espresso.jpg" },
  { from: 0.3, to: 0.455, title: "Nine bars of pressure", body: "Ground fresh for every order and pulled for 28 seconds, slow enough to keep the sweetness.", place: "items-center justify-end text-left", image: "/images/espresso.jpg" },
  { from: 0.49, to: 0.6, title: "Then the milk", body: "Steamed to 62 degrees and poured by hand, so no two cups look quite the same.", place: "items-start justify-start text-left pt-28", image: "/images/barista.jpg" },
  { from: 0.675, to: 0.775, title: "Or pour it over ice", body: "Clear ice, a chilled double shot, and cold milk left to find its own way down the glass.", place: "items-center justify-start text-left", image: "/images/iced.jpg" },
  { from: 0.835, to: 0.935, title: "Stay a while", body: "Low light, long tables and a seat that is yours for as long as the cup lasts.", place: "items-end justify-center text-center", image: "/images/interior.jpg" },
];

function Fallback() {
  return (
    <section id="top" tabIndex={-1} className="relative">
      <div className="relative grid min-h-svh place-items-center overflow-hidden">
        <Image src="/images/interior.jpg" alt="The café bar in warm evening light" fill priority sizes="100vw" className="object-cover opacity-45" />
        <div className="gutter relative max-w-6xl text-center">
          <h1 className="title-lg uppercase">More than coffee. It&apos;s an experience.</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-cream/85">Crafted with passion. Brewed to perfection. Served with love.</p>
          <HeroButtons />
        </div>
      </div>
      <div className="gutter mx-auto grid max-w-7xl gap-16 py-24">
        {chapters.map((c, i) => (
          <article key={c.title} className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[&>div]:order-first" : ""}`}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm"><Image src={c.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /></div>
            <div><h2 className="title-lg">{c.title}</h2><p className="measure mt-5 text-cream/80">{c.body}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}

function HeroButtons() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <MagneticButton className="btn-solid" onClick={() => scrollToId("menu")}>Explore Our Menu</MagneticButton>
      <MagneticButton onClick={() => scrollToId("about")}>Discover Our Story</MagneticButton>
    </div>
  );
}

export default function Story() {
  const device = useDevice();
  const section = useRef<HTMLElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const near = useNearViewport(section, "10%");
  const cinematic = device.ready && device.webgl && !device.reduced;

  useEffect(() => {
    if (!cinematic || !section.current) return;
    const root = section.current;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root, start: "top top", end: "bottom bottom", scrub: true,
        onUpdate: (s) => { motionState.story = s.progress; },
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.4 },
      });
      tl.to(hero.current, { autoAlpha: 0, y: -70, scale: 1.05, duration: 0.07 }, 0.035);

      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((el, i) => {
        const c = chapters[i];
        const span = c.to - c.from;
        gsap.set(el, { autoAlpha: 0 });
        tl.fromTo(el, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: span * 0.26, ease: "power2.out" }, c.from);
        tl.to(el, { autoAlpha: 0, y: -46, duration: span * 0.22, ease: "power2.in" }, c.to - span * 0.22);
      });
      tl.fromTo("[data-finale]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.035 }, 0.955);
      tl.set({}, {}, 1);
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [cinematic]);

  if (device.ready && !cinematic) return <Fallback />;

  return (
    <section ref={section} id="top" tabIndex={-1} aria-label="The story of a cup of coffee" className="relative h-[1050svh] outline-none">
      <div className="grain sticky top-0 h-svh w-full overflow-hidden bg-black-coffee">
        <div className="absolute inset-0">{cinematic && <StoryCanvas lite={device.lite} active={near} />}</div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(10,5,2,.62)_100%)]" />

        <div ref={hero} className="gutter absolute inset-0 flex flex-col items-center justify-between bg-[linear-gradient(to_top,rgba(14,7,3,.94)_0%,rgba(14,7,3,.72)_24%,transparent_40%)] pt-22 pb-6 text-center">
          <h1 className="max-w-[22ch] text-[clamp(2.15rem,5.5vw,5.6rem)] uppercase drop-shadow-[0_4px_40px_rgba(10,5,2,.7)]">
            <span className="block">More than coffee.</span>
            <span className="block">It&apos;s an experience.</span>
          </h1>
          <div>
            <p className="text-cream/90 md:text-lg">Crafted with passion. Brewed to perfection. Served with love.</p>
            <HeroButtons />
            <ChevronDown aria-hidden size={20} className="mx-auto mt-4 text-gold" />
          </div>
        </div>

        {chapters.map((c) => (
          <div key={c.title} data-chapter className={`gutter pointer-events-none invisible absolute inset-0 flex py-20 md:py-24 ${c.place}`}>
            <div className="max-w-xl lg:max-w-[31vw] drop-shadow-[0_2px_24px_rgba(10,5,2,.85)]">
              <h2 className="title-lg">{c.title}</h2>
              <p className="mt-4 max-w-md text-cream/90 md:text-lg">{c.body}</p>
            </div>
          </div>
        ))}

        <div data-finale className="gutter invisible absolute inset-0 flex flex-col items-center justify-center text-center">
          <h2 className="title-lg max-w-[16ch]">Now, what are you having?</h2>
          <div className="mt-8"><MagneticButton className="btn-solid" onClick={() => scrollToId("menu")}>See the full menu</MagneticButton></div>
        </div>
      </div>
    </section>
  );
}
