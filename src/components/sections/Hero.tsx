"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mountain, Award, Flame, ChevronDown } from "lucide-react";
import { HeroCanvas } from "@/components/canvas/HeroCanvas";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { useOrder } from "@/components/providers/OrderProvider";
import { gsap, useGSAP } from "@/lib/gsap";
import { images } from "@/data/site";

const lines = [
  { text: "Donde la montaña", className: "" },
  { text: "se vuelve oro.", className: "italic text-parchment/90 md:pl-[1.2em]" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** Temperatura de grano simulada: oscila como una tostadora en fase de desarrollo. */
function useLiveRoast() {
  const [state, setState] = useState({ temp: 203.4, seconds: 9 * 60 + 12 });
  useEffect(() => {
    const id = window.setInterval(() => {
      setState((s) => {
        const drift = (Math.random() - 0.42) * 0.6;
        const temp = Math.min(206.8, Math.max(201.2, s.temp + drift));
        const seconds = s.seconds >= 12 * 60 ? 7 * 60 : s.seconds + 1;
        return { temp, seconds };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  const mm = Math.floor(state.seconds / 60);
  const ss = String(state.seconds % 60).padStart(2, "0");
  return { temp: state.temp.toFixed(1), clock: `${mm}:${ss}` };
}

export function Hero() {
  const reduce = useReducedMotion();
  const scrollTo = useScrollTo();
  const { requestPrefill } = useOrder();
  const roast = useLiveRoast();
  const root = useRef<HTMLElement>(null);

  // Parallax multicapa: foto, contenido y velo se desplazan a velocidades distintas
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-layer='photo']", { yPercent: 18, scale: 1.08, ease: "none", scrollTrigger: st });
        gsap.to("[data-layer='copy']", { yPercent: -22, opacity: 0.1, ease: "none", scrollTrigger: st });
        gsap.to("[data-layer='metrics']", { yPercent: -45, ease: "none", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  let wordIndex = 0;

  return (
    <section
      id="inicio"
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-14 pt-32 md:items-center md:pb-0"
    >
      {/* Capa 1: fotografía editorial */}
      <div data-layer="photo" className="absolute inset-y-0 right-0 -z-30 w-full md:w-[62%]">
        <Image
          src={images.hero.src}
          alt={images.hero.alt}
          fill
          priority
          sizes="(min-width: 768px) 62vw, 100vw"
          className="object-cover opacity-45 [mask-image:linear-gradient(to_right,transparent,black_45%)] max-md:[mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
      </div>
      {/* Capa 2: velo esmeralda y viñeta */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_80%_70%_at_70%_40%,rgb(13_33_27/0.35),transparent_60%),linear-gradient(to_top,var(--color-obsidian),transparent_40%)]" />
      {/* Capa 3: escena WebGL */}
      <div className="absolute inset-0 -z-10">
        <HeroCanvas />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
        <div data-layer="copy" className="max-w-3xl">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.2 }}
            className="mb-6 flex items-center gap-3 text-sm text-parchment/65"
          >
            <span className="h-px w-10 bg-gold/70" aria-hidden="true" />
            Salento, Quindío. Café de 1.700 a 2.150 metros.
          </motion.p>

          <h1 id="hero-title" className="font-display text-[clamp(3.4rem,9.5vw,8.6rem)] font-light leading-[0.9] tracking-[-0.02em]">
            {lines.map((line) => (
              <span key={line.text} className={`block ${line.className}`}>
                {line.text.split(" ").map((word) => {
                  const i = wordIndex++;
                  return (
                    <motion.span
                      key={`${word}-${i}`}
                      className="inline-block"
                      initial={reduce ? false : { opacity: 0, filter: "blur(14px)", y: "0.3em" }}
                      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                      transition={{ duration: 1.4, ease, delay: 0.35 + i * 0.09 }}
                    >
                      {word}&nbsp;
                    </motion.span>
                  );
                })}
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.2, ease, delay: 1.1 }}
            className="mt-8 max-w-xl text-base leading-relaxed text-parchment/75 md:text-lg"
          >
            Micro-lotes de seis fincas colombianas, tostados en tandas de cinco kilos frente a la barra y servidos por
            baristas Q-Grader. Conoce la finca, la altura y la curva de cada taza que pruebas.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 1.3 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <MagneticButton onClick={() => scrollTo("#coleccion")}>Explorar la colección</MagneticButton>
            <MagneticButton
              variant="ghost"
              onClick={() => {
                requestPrefill({ experience: "Ritual Omakase" });
                scrollTo("#contacto");
              }}
            >
              Reservar cata privada
            </MagneticButton>
          </motion.div>
        </div>
      </div>

      {/* Métricas flotantes en tiempo real */}
      <div
        data-layer="metrics"
        className="pointer-events-none absolute bottom-24 right-5 hidden flex-col items-end gap-3 md:right-8 md:flex lg:bottom-28 xl:right-[max(2rem,calc((100vw-80rem)/2+2rem))]"
      >
        {[
          { icon: Award, label: "Puntaje SCA promedio", value: "90.5+", tone: "text-gold" },
          { icon: Mountain, label: "Altitud del lote más alto", value: "2,150 m.s.n.m.", tone: "text-parchment" },
        ].map((m, i) => (
          <motion.div
            key={m.label}
            initial={reduce ? false : { opacity: 0, x: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, ease, delay: 1.5 + i * 0.12 }}
            className="glass pointer-events-auto flex min-w-[15rem] items-center gap-3 rounded-2xl px-4 py-3"
          >
            <m.icon className="h-4 w-4 text-gold" aria-hidden="true" />
            <div>
              <p className="text-[0.7rem] text-parchment/55">{m.label}</p>
              <p className={`tabular text-lg font-semibold ${m.tone}`}>{m.value}</p>
            </div>
          </motion.div>
        ))}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: 30, filter: "blur(10px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, ease, delay: 1.74 }}
          className="glass pointer-events-auto flex min-w-[15rem] items-center gap-3 rounded-2xl px-4 py-3"
          role="status"
          aria-live="off"
        >
          <Flame className="h-4 w-4 text-copper" aria-hidden="true" />
          <div className="flex-1">
            <p className="flex items-center gap-2 text-[0.7rem] text-parchment/55">
              <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-copper" aria-hidden="true" />
              Tostión en vivo, lote Pink Bourbon
            </p>
            <p className="tabular text-lg font-semibold text-parchment">
              {roast.temp} °C <span className="text-sm font-normal text-parchment/50">a los {roast.clock}</span>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Métricas compactas en móvil */}
      <div className="absolute inset-x-5 top-24 flex gap-2 overflow-x-auto md:hidden">
        <span className="glass tabular shrink-0 rounded-full px-3 py-1.5 text-xs">
          SCA <b className="text-gold">90.5+</b>
        </span>
        <span className="glass tabular shrink-0 rounded-full px-3 py-1.5 text-xs">2,150 m.s.n.m.</span>
        <span className="glass tabular flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs">
          <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-copper" aria-hidden="true" />
          {roast.temp} °C
        </span>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollTo("#nosotros")}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-parchment/50 transition-colors hover:text-gold md:flex"
        aria-label="Bajar a la historia de origen"
      >
        Desliza
        <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
      </motion.button>
    </section>
  );
}
