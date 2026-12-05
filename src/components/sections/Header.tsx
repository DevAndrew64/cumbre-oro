"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useScrollTo, useLenis } from "@/components/providers/SmoothScroll";
import { useOrder } from "@/components/providers/OrderProvider";
import { navLinks, site } from "@/data/site";

export function Header() {
  const [active, setActive] = useState<string>("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const scrollTo = useScrollTo();
  const lenis = useLenis();
  const { requestPrefill } = useOrder();
  const reduce = useReducedMotion();

  // Sección activa según la posición de lectura
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (window.scrollY < window.innerHeight * 0.4) setActive("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Bloquea el scroll mientras el menú móvil está abierto
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  const go = (id: string) => {
    setOpen(false);
    // Espera a que el overlay libere el scroll antes de desplazar
    window.setTimeout(() => scrollTo(`#${id}`), open ? 320 : 0);
  };

  const bookTasting = () => {
    requestPrefill({ experience: "Ritual Omakase" });
    go("contacto");
  };

  const indicator = hovered ?? active;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-5">
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border py-2 pl-4 pr-2 transition-all duration-500 md:pl-6 ${
            scrolled ? "glass border-white/10 shadow-[0_20px_60px_-25px_rgba(0,0,0,0.9)]" : "border-transparent bg-transparent"
          }`}
        >
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              go("inicio");
            }}
            aria-label={`${site.name}, ir al inicio`}
          >
            <Logo />
          </a>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1" onPointerLeave={() => setHovered(null)}>
              {navLinks.map((link) => {
                const isActive = active === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(link.id);
                      }}
                      onPointerEnter={() => setHovered(link.id)}
                      onFocus={() => setHovered(link.id)}
                      onBlur={() => setHovered(null)}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative block rounded-full px-4 py-2 text-[0.82rem] font-medium transition-colors duration-300 ${
                        isActive ? "text-obsidian" : "text-parchment/75 hover:text-parchment"
                      }`}
                    >
                      {indicator === link.id && (
                        <motion.span
                          layoutId="nav-indicator"
                          className={`absolute inset-0 -z-10 rounded-full ${isActive ? "bg-gold" : "bg-white/10"}`}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <MagneticButton onClick={bookTasting} className="!py-2.5">
                Cata privada
              </MagneticButton>
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 backdrop-blur-xl lg:hidden"
              aria-label="Abrir menú"
              aria-expanded={open}
              aria-controls="menu-movil"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-movil"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            className="fixed inset-0 z-[60] flex flex-col bg-obsidian/95 px-6 pb-10 pt-5 backdrop-blur-2xl"
            initial={{ clipPath: "circle(0% at calc(100% - 3rem) 2.6rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 3rem) 2.6rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 3rem) 2.6rem)" }}
            transition={{ duration: reduce ? 0 : 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/15"
                aria-label="Cerrar menú"
                autoFocus
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Móvil" className="mt-14 flex-1">
              <ul className="space-y-2">
                {navLinks.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ delay: reduce ? 0 : 0.18 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(link.id);
                      }}
                      className="group flex items-baseline justify-between border-b border-white/10 py-3"
                    >
                      <span className="font-display text-5xl font-light italic text-parchment transition-colors group-hover:text-gold sm:text-6xl">
                        {link.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduce ? 0 : 0.6 }}
              className="space-y-4"
            >
              <MagneticButton onClick={bookTasting} className="w-full">
                Reservar cata privada
              </MagneticButton>
              <p className="text-center text-sm text-parchment/50">{site.address}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
