import { Info } from "lucide-react";
import { testimonials } from "@/data/site";

export function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="relative border-y border-white/10 bg-emerald-deep py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-baseline">
          <h2 id="testimonials-title" className="font-display text-[clamp(2.2rem,4vw,3.6rem)] font-light leading-none">
            Lo que dicen en la barra
          </h2>
          <p className="flex items-center gap-2 text-sm text-parchment/55">
            <Info className="h-4 w-4 text-copper" aria-hidden="true" />
            Testimonios de muestra con fines ilustrativos; no corresponden a clientes reales.
          </p>
        </div>

        <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10">
          {testimonials.map((t, i) => (
            <figure key={t.name} className={`flex flex-col md:px-10 ${i === 0 ? "md:pl-0" : ""} ${i === testimonials.length - 1 ? "md:pr-0" : ""}`}>
              <span aria-hidden="true" className="font-display text-7xl leading-none text-gold/70">
                &ldquo;
              </span>
              <blockquote className="-mt-4 font-display text-[1.55rem] font-light italic leading-[1.35] text-parchment/90">
                {t.quote}
              </blockquote>
              <figcaption className="mt-8 flex flex-1 flex-col justify-end">
                <span className="font-semibold">{t.name}</span>
                <span className="text-sm text-parchment/55">{t.role}</span>
                <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-copper/40 bg-copper/10 px-3 py-1 text-xs text-copper">
                  Testimonio ilustrativo de muestra
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
