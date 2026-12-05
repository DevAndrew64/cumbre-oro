"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { X, Expand } from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { useLenis } from "@/components/providers/SmoothScroll";
import { gallery } from "@/data/site";

type Item = (typeof gallery)[number];

function MagneticTile({ item, index, onOpen }: { item: Item; index: number; onOpen: (i: number) => void }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 15 });
  const sy = useSpring(y, { stiffness: 150, damping: 15 });

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * 18);
    y.set(((e.clientY - r.top) / r.height - 0.5) * 18);
  };

  return (
    <motion.li className={`min-h-[240px] ${item.span}`} style={{ x: sx, y: sy }}>
      <button
        type="button"
        onClick={() => onOpen(index)}
        onPointerMove={onMove}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
        }}
        className="group relative block h-full w-full overflow-hidden rounded-[1.5rem] text-left"
        aria-label={`Ampliar imagen: ${item.caption}`}
      >
        <motion.div layoutId={`gallery-${index}`} className="absolute inset-0">
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.09]"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute inset-x-5 bottom-4 flex items-center justify-between">
          <span className="font-display text-2xl italic">{item.caption}</span>
          <Expand className="h-4 w-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
        </div>
      </button>
    </motion.li>
  );
}

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const lenis = useLenis();
  const item = open !== null ? gallery[open] : undefined;
  const returnFocus = useRef<HTMLElement | null>(null);

  const openAt = (i: number) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(i);
  };

  // Devuelve el foco a la miniatura que abrió el visor
  useEffect(() => {
    if (open === null) returnFocus.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % gallery.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + gallery.length) % gallery.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [open, lenis]);

  return (
    <section id="galeria" aria-labelledby="gallery-title" className="relative py-28 outline-none md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-5 text-sm text-gold">El espacio</p>
            <RevealText
              as="h2"
              id="gallery-title"
              text="Piedra, madera y vapor."
              className="font-display text-[clamp(2.4rem,4.8vw,4.2rem)] font-light leading-[1.02]"
            />
          </div>
          <p className="max-w-sm leading-relaxed text-parchment/60">
            Una casona de bahareque restaurada con barra de filtrados, salón de plantas y la tostadora a la vista.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-4 md:auto-rows-[260px] md:grid-cols-4">
          {gallery.map((g, i) => (
            <MagneticTile key={g.src} item={g} index={i} onOpen={openAt} />
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {item && open !== null && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-xl md:p-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={item.caption}
          >
            <motion.figure
              className="relative h-[70vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div layoutId={`gallery-${open}`} className="absolute inset-0 overflow-hidden rounded-[1.5rem]">
                <Image src={item.src} alt={item.alt} fill sizes="90vw" className="object-cover" />
              </motion.div>
              <figcaption className="absolute -bottom-10 left-0 font-display text-2xl italic">{item.caption}</figcaption>
            </motion.figure>
            <button
              type="button"
              onClick={() => setOpen(null)}
              autoFocus
              className="absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-obsidian/60"
              aria-label="Cerrar imagen"
            >
              <X className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
