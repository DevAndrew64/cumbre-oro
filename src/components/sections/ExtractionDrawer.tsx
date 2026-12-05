"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Scale, Thermometer, Timer, Droplets, Plus } from "lucide-react";
import { toast } from "sonner";
import { useLenis, useScrollTo } from "@/components/providers/SmoothScroll";
import { useOrder } from "@/components/providers/OrderProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { formatCOP, type Varietal } from "@/data/varietals";

export function ExtractionDrawer({ varietal, onClose }: { varietal: Varietal | null; onClose: () => void }) {
  const lenis = useLenis();
  const scrollTo = useScrollTo();
  const { requestPrefill } = useOrder();
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const open = varietal !== null;

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Trampa de foco simple dentro del panel
      if (e.key === "Tab" && panel.current) {
        const focusables = panel.current.querySelectorAll<HTMLElement>("button, a[href], [tabindex]:not([tabindex='-1'])");
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      returnFocus.current?.focus({ preventScroll: true });
    };
  }, [open, lenis, onClose]);

  const addToOrder = () => {
    if (!varietal) return;
    requestPrefill({ varietalId: varietal.id, method: varietal.recipe.method });
    toast.success(`${varietal.name} agregado a tu pedido`, {
      description: `Método ${varietal.recipe.method}. Completa tus datos para enviarlo por WhatsApp.`,
    });
    onClose();
    window.setTimeout(() => scrollTo("#pedido"), 350);
  };

  return (
    <AnimatePresence>
      {varietal && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            data-lenis-prevent
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col overflow-y-auto border-l border-white/10 bg-emerald-deep/95 backdrop-blur-2xl"
          >
            <div className="relative h-56 shrink-0">
              <Image src={varietal.image} alt={varietal.imageAlt} fill sizes="512px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-deep to-transparent" />
              <button
                type="button"
                onClick={onClose}
                autoFocus
                className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-obsidian/60 backdrop-blur-md transition-colors hover:border-gold"
                aria-label="Cerrar receta"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col px-7 pb-8">
              <p className="text-sm text-parchment/55">
                {varietal.farm}, {varietal.municipality} ({varietal.department})
              </p>
              <h3 id="drawer-title" className="mt-1 font-display text-5xl leading-none">
                {varietal.name}
              </h3>
              <p className="mt-4 leading-relaxed text-parchment/70">{varietal.story}</p>

              <div className="mt-8 rounded-2xl border border-white/10 bg-obsidian/40 p-5">
                <div className="flex items-baseline justify-between">
                  <p className="font-display text-2xl italic">Receta de extracción</p>
                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-obsidian">{varietal.recipe.method}</span>
                </div>
                <dl className="tabular mt-5 grid grid-cols-2 gap-4">
                  {[
                    { icon: Scale, label: "Dosis", value: `${varietal.recipe.dose} g` },
                    {
                      icon: Droplets,
                      label: varietal.recipe.method === "Espresso" ? "En taza" : "Agua",
                      value: `${varietal.recipe.water} g (1:${(varietal.recipe.water / varietal.recipe.dose).toFixed(1)})`,
                    },
                    { icon: Thermometer, label: "Temperatura", value: `${varietal.recipe.temperature} °C` },
                    { icon: Timer, label: "Tiempo total", value: varietal.recipe.method === "Espresso" ? `${varietal.recipe.time.slice(2)} s` : `${varietal.recipe.time} min` },
                  ].map((r) => (
                    <div key={r.label} className="rounded-xl bg-white/[0.03] p-3">
                      <dt className="flex items-center gap-1.5 text-xs text-parchment/55">
                        <r.icon className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        {r.label}
                      </dt>
                      <dd className="mt-1 text-lg font-semibold">{r.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-sm text-parchment/60">Molienda: {varietal.recipe.grind}</p>
                <ol className="mt-5 space-y-3">
                  {varietal.recipe.steps.map((step, i) => (
                    <li key={step} className="flex gap-3 text-[0.95rem] leading-relaxed text-parchment/80">
                      <span className="tabular grid h-6 w-6 shrink-0 place-items-center rounded-full border border-copper/50 text-xs text-copper">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-auto flex items-center justify-between gap-4 pt-8">
                <p>
                  <span className="block text-xs text-parchment/50">Taza de autor</span>
                  <span className="tabular text-2xl font-semibold">{formatCOP(varietal.price)}</span>
                </p>
                <MagneticButton onClick={addToOrder} strength={0.2}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Agregar al pedido
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
