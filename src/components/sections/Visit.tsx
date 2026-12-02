"use client";

import Image from "next/image";
import { useState } from "react";
import { Camera, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { MagneticButton, RevealTitle } from "@/components/ui/Motion";

const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`;

export default function Visit() {
  // The map loads only on request, which keeps Google's scripts off the initial page.
  const [mapOn, setMapOn] = useState(false);
  const contact = [
    { icon: Phone, label: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    { icon: MessageCircle, label: "Message us on WhatsApp", href: `https://wa.me/${site.whatsapp}` },
    { icon: Camera, label: `${site.instagramHandle} on Instagram`, href: site.instagram },
    { icon: Mail, label: site.email, href: `mailto:${site.email}` },
  ];

  return (
    <>
      <section id="visit" tabIndex={-1} className="gutter relative bg-black-coffee py-24 outline-none md:py-32">
        <RevealTitle lines={["Find us"]} className="title-xl" />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div className="grid content-start gap-9">
            <address className="font-display text-3xl leading-snug not-italic">{site.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
            <dl className="grid max-w-sm gap-1.5">
              {site.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 border-b border-mocha/50 py-2"><dt className="text-latte">{h.days}</dt><dd className="tabular-nums">{h.time}</dd></div>
              ))}
            </dl>
            <ul className="grid gap-1">
              {contact.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 transition-colors hover:text-gold">
                    <Icon size={18} className="text-gold" /> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative min-h-[26rem] overflow-hidden rounded-sm bg-espresso">
            {mapOn ? (
              <iframe
                title={`Map showing ${site.name}`} className="absolute inset-0 size-full border-0"
                style={{ filter: "sepia(.45) saturate(.7) brightness(.82) contrast(1.05)" }}
                src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=16&output=embed`}
                loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <Image src="/images/interior.jpg" alt="" fill sizes="60vw" className="object-cover opacity-35" />
                <div className="relative flex flex-wrap justify-center gap-3 p-4">
                  <MagneticButton className="btn-solid" onClick={() => setMapOn(true)}><MapPin size={17} /> Show map</MagneticButton>
                  <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-pour">Get directions</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Visit us" className="grain relative grid min-h-svh place-items-center overflow-hidden text-center">
        <Image src="/images/espresso.jpg" alt="" fill sizes="100vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,11,6,.35)_0%,#140b06_88%)]" />
        <div className="gutter relative">
          <RevealTitle lines={["Your next favorite", "coffee is waiting."]} className="title-lg uppercase" />
          <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-pour btn-solid mt-10 uppercase">Visit us today</a>
        </div>
      </section>

      <footer className="gutter flex flex-wrap justify-between gap-2 bg-black-coffee py-6 text-[0.95rem] text-latte">
        <span>{site.name}</span>
        <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
      </footer>
    </>
  );
}
