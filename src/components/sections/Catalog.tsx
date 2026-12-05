"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Mountain, FlaskConical } from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { RevealText } from "@/components/ui/RevealText";
import { ExtractionDrawer } from "@/components/sections/ExtractionDrawer";
import { varietals, processFilters, formatCOP, type ProcessFilter, type Varietal } from "@/data/varietals";

export function Catalog() {
  const [filter, setFilter] = useState<ProcessFilter>("Todos");
  const [selected, setSelected] = useState<Varietal | null>(null);

  const visible = useMemo(
    () => (filter === "Todos" ? varietals : varietals.filter((v) => v.family === filter)),
    [filter],
  );

  return (
    <section id="coleccion" aria-labelledby="catalog-title" className="relative py-28 outline-none md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-5 text-sm text-gold">La colección de la casa</p>
            <RevealText
              as="h2"
              id="catalog-title"
              text="Seis orígenes. Seis maneras de entender Colombia."
              className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-light leading-[1]"
            />
          </div>

          <LayoutGroup id="process-filter">
            <div role="radiogroup" aria-label="Filtrar por proceso" className="glass inline-flex self-start rounded-full p-1 md:self-auto">
              {processFilters.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={filter === f}
                  onClick={() => setFilter(f)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-5 ${
                    filter === f ? "text-obsidian" : "text-parchment/70 hover:text-parchment"
                  }`}
                >
                  {filter === f && (
                    <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                  )}
                  <span className="relative">{f}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <p className="sr-only" aria-live="polite">
          {visible.length} varietales visibles
        </p>

        <motion.ul layout className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((v) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <SpotlightCard className="h-full" innerClassName="flex flex-col">
                  <article className="flex h-full flex-col">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={v.image}
                        alt={v.imageAlt}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                        className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover/spot:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-emerald-deep via-emerald-deep/10 to-transparent" />
                      <span className="tabular absolute right-4 top-4 rounded-full border border-gold/40 bg-obsidian/60 px-3 py-1 text-sm font-semibold text-gold backdrop-blur-md">
                        SCA {v.sca.toFixed(1)}
                      </span>
                    </div>

                    <div className="relative z-20 -mt-10 flex flex-1 flex-col px-6 pb-6">
                      <p className="text-sm text-parchment/55">
                        {v.farm}, {v.department}
                      </p>
                      <h3 className="mt-1 font-display text-[2rem] leading-tight">{v.name}</h3>
                      <p className="mt-3 text-[0.95rem] leading-relaxed text-parchment/70">{v.notes.map((n, i) => (i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1))).join(", ")}.</p>

                      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-parchment/60">
                        <span className="rounded-full bg-white/5 px-2.5 py-1">Proceso {v.process}</span>
                        <span className="tabular flex items-center gap-1">
                          <Mountain className="h-3.5 w-3.5 text-gold/80" aria-hidden="true" />
                          {v.altitude.toLocaleString("es-CO")} m
                        </span>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                        <p>
                          <span className="block text-xs text-parchment/50">Taza de autor</span>
                          <span className="tabular text-xl font-semibold">{formatCOP(v.price)}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelected(v)}
                          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium transition-colors hover:border-gold hover:text-gold"
                          aria-haspopup="dialog"
                        >
                          <FlaskConical className="h-4 w-4" aria-hidden="true" />
                          Ver receta
                        </button>
                      </div>
                    </div>
                  </article>
                </SpotlightCard>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <ExtractionDrawer varietal={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
