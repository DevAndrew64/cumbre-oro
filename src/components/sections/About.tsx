"use client";

import Image from "next/image";
import { useRef } from "react";
import { RevealText } from "@/components/ui/RevealText";
import { gsap, useGSAP } from "@/lib/gsap";
import { images } from "@/data/site";

const facts = [
  { value: "6", label: "fincas aliadas en cinco departamentos" },
  { value: "5 kg", label: "por tanda de tostión, nunca más" },
  { value: "72 h", label: "máximo entre el tueste y tu taza" },
];

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          const speed = Number(el.dataset.speed ?? 0);
          gsap.fromTo(
            el,
            { yPercent: speed * 30 },
            {
              yPercent: -speed * 30,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="nosotros" ref={root} aria-labelledby="about-title" className="relative overflow-hidden py-28 outline-none md:py-40">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-6 lg:col-span-6">
          <p className="mb-6 text-sm text-gold">Nuestra historia</p>
          <RevealText
            as="h2"
            id="about-title"
            text="Nacimos en una finca, no en una oficina."
            className="font-display text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[0.98] tracking-[-0.01em]"
          />
          <div className="mt-10 max-w-[34rem] space-y-6 text-[1.05rem] leading-[1.75] text-parchment/72">
            <p>
              Cumbre &amp; Oro empezó en 2019 como un secadero de café en las laderas de Salento. Tres generaciones de
              caficultores, una tostadora de cinco kilos y una pregunta: ¿por qué el mejor café de Colombia casi nunca se
              toma en Colombia?
            </p>
            <p>
              Hoy somos un laboratorio de tostión y una barra de autor. Compramos directo a seis fincas, pagamos por
              encima del precio justo y tostamos cada lote frente a ti, para que la taza cuente la montaña de donde
              viene.
            </p>
          </div>

          <dl className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="tabular block font-display text-4xl text-gold md:text-5xl">{f.value}</span>
                  <span className="mt-2 block text-sm leading-snug text-parchment/60">{f.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Composición de capas con parallax a velocidades distintas */}
        <div className="relative h-[520px] md:col-span-6 md:h-[680px]">
          <div data-speed="0.25" className="absolute right-0 top-0 h-[78%] w-[78%] overflow-hidden rounded-[2rem]">
            <Image src={images.origin.src} alt={images.origin.alt} fill sizes="(min-width: 768px) 40vw, 80vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/60 to-transparent" />
          </div>
          <div
            data-speed="-0.35"
            className="absolute bottom-0 left-0 h-[46%] w-[52%] overflow-hidden rounded-[1.5rem] border border-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]"
          >
            <Image src={images.beans.src} alt={images.beans.alt} fill sizes="(min-width: 768px) 26vw, 52vw" className="object-cover" />
          </div>
          <div data-speed="-0.6" className="glass absolute bottom-[38%] left-[34%] rounded-2xl px-5 py-4 md:left-[40%]">
            <p className="text-xs text-parchment/55">Cosecha 2026, Urrao</p>
            <p className="font-display text-2xl italic">Caturra Chiroso</p>
          </div>
        </div>
      </div>
    </section>
  );
}
