"use client";

import Image from "next/image";
import { Sprout, Flame, Award, Clock3, Users } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RevealText } from "@/components/ui/RevealText";
import { useOrder } from "@/components/providers/OrderProvider";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { images, OMAKASE_PRICE } from "@/data/site";
import { formatCOP } from "@/data/varietals";

const benefits = [
  {
    icon: Sprout,
    title: "Trazabilidad directa en finca",
    body: "Cada taza lleva el nombre de la finca, la familia que la cultivó y la fecha de cosecha. Pagamos 40 % sobre el precio de bolsa.",
    detail: "6 fincas, 0 intermediarios",
    span: "md:col-start-3 md:row-start-1",
  },
  {
    icon: Flame,
    title: "Tostión en micro-lotes bajo demanda",
    body: "Tostamos cinco kilos a la vez, sólo lo que se va a servir esa semana. Nada se queda en una bodega perdiendo aroma.",
    detail: "Tostado hace menos de 72 h",
    span: "md:col-start-3 md:row-start-2",
  },
  {
    icon: Award,
    title: "Baristas Q-Grader certificados",
    body: "Nuestro equipo está certificado por el Coffee Quality Institute para catar y calificar café con el protocolo SCA. Te explican lo que estás probando, sin pose.",
    detail: "4 Q-Graders en barra",
    span: "md:col-span-3 md:row-start-3",
  },
];

export function Benefits() {
  const { requestPrefill } = useOrder();
  const scrollTo = useScrollTo();

  return (
    <section id="ritual" aria-labelledby="benefits-title" className="relative py-28 outline-none md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="mb-5 text-sm text-gold">Por qué venir</p>
          <RevealText
            as="h2"
            id="benefits-title"
            text="Lo que cambia cuando el tostador te mira a los ojos."
            className="font-display text-[clamp(2.4rem,4.8vw,4.2rem)] font-light leading-[1.02]"
          />
        </div>

        <div className="mt-14 grid auto-rows-auto gap-5 md:grid-cols-3">
          {/* Oferta destacada */}
          <TiltCard max={4} className="rounded-[2rem]" wrapperClassName="md:col-span-2 md:row-span-2">
            <article className="relative flex h-full min-h-[520px] flex-col justify-end overflow-hidden rounded-[2rem] border border-gold/30 p-7 md:p-10">
              <Image src={images.omakase.src} alt={images.omakase.alt} fill sizes="(min-width: 768px) 60vw, 100vw" className="-z-10 object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-obsidian via-obsidian/75 to-obsidian/10" />
              <span className="absolute left-7 top-7 rounded-full bg-copper px-3.5 py-1.5 text-xs font-bold text-obsidian md:left-10 md:top-10">
                Oferta destacada
              </span>

              <h3 className="font-display text-[clamp(2.6rem,5vw,4.6rem)] font-light italic leading-[0.95]">
                Ritual Omakase
                <br />
                del Café
              </h3>
              <p className="mt-5 max-w-lg leading-relaxed text-parchment/80">
                Degustación sensorial de tres varietales exóticos en la barra de autor. El barista decide el orden, el
                método y la temperatura; tú sólo pruebas, preguntas y descubres.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-parchment/70">
                <li className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-gold" aria-hidden="true" /> 75 minutos
                </li>
                <li className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gold" aria-hidden="true" /> 2 a 6 personas
                </li>
                <li className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-gold" aria-hidden="true" /> Geisha, Pink Bourbon y Maragogipe
                </li>
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <MagneticButton
                  onClick={() => {
                    requestPrefill({ experience: "Ritual Omakase" });
                    scrollTo("#pedido");
                  }}
                >
                  Reservar el ritual
                </MagneticButton>
                <p className="tabular">
                  <span className="text-2xl font-semibold text-gold">{formatCOP(OMAKASE_PRICE)}</span>
                  <span className="ml-2 text-sm text-parchment/55">por persona, jueves a domingo</span>
                </p>
              </div>
            </article>
          </TiltCard>

          {benefits.map((b) => (
            <div key={b.title} className={b.span}>
              <TiltCard className="rounded-[1.75rem]">
                <article className="glass flex h-full flex-col rounded-[1.75rem] p-7">
                  <b.icon className="h-6 w-6 text-gold" aria-hidden="true" />
                  <h3 className="mt-5 font-display text-[1.9rem] leading-tight">{b.title}</h3>
                  <p className="mt-3 leading-relaxed text-parchment/65">{b.body}</p>
                  <p className="tabular mt-6 border-t border-white/10 pt-4 text-sm text-copper">{b.detail}</p>
                </article>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
