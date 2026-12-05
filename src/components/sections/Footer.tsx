"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/ui/Logo";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { navLinks, site } from "@/data/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Footer() {
  const scrollTo = useScrollTo();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Escribe un correo válido, por ejemplo nombre@correo.com.");
      return;
    }
    setError(null);
    setEmail("");
    toast.success("Suscripción registrada", {
      description: "Te escribiremos cuando salga el próximo micro-lote. (Demostración: no se envían correos.)",
    });
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/10 pt-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-5 max-w-sm leading-relaxed text-parchment/60">
              Laboratorio de tostión y barra de autor en Salento, Quindío. Café colombiano de altura, de la finca a tu
              taza.
            </p>
            <ul className="mt-6 flex gap-3" aria-label="Redes sociales">
              {site.social.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15 transition-colors hover:border-gold hover:text-gold"
                  >
                    <SocialIcon name={s.name} className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Enlaces rápidos" className="md:col-span-3">
            <p className="mb-4 text-sm text-parchment/45">Explorar</p>
            <ul className="space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(`#${l.id}`);
                    }}
                    className="text-parchment/80 transition-colors hover:text-gold"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <form onSubmit={subscribe} noValidate className="md:col-span-4" aria-label="Boletín">
            <label htmlFor="newsletter" className="mb-4 block text-sm text-parchment/45">
              Boletín de micro-lotes
            </label>
            <p className="mb-4 text-parchment/75">Un correo al mes cuando sale una cosecha nueva. Nada más.</p>
            <div className="flex gap-2">
              <input
                id="newsletter"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "newsletter-error" : undefined}
                className="field !rounded-full"
              />
              <button type="submit" className="shine shrink-0 rounded-full bg-gold px-5 text-sm font-semibold text-obsidian transition-colors hover:bg-gold-soft">
                Suscribirme
              </button>
            </div>
            {error && (
              <p id="newsletter-error" role="alert" className="mt-2 text-sm text-copper">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Cierre monumental */}
      <p
        aria-hidden="true"
        className="text-gold-gradient animate-gold-drift mt-20 select-none whitespace-nowrap text-center font-display text-[clamp(4.5rem,17vw,17rem)] font-light italic leading-[0.8] tracking-[-0.03em]"
      >
        Cumbre &amp; Oro
      </p>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-3 border-t border-white/10 px-5 py-8 text-sm text-parchment/45 md:flex-row md:items-center md:justify-between md:px-8">
        <p>© {new Date().getFullYear()} Cumbre &amp; Oro Reserve Coffee Lab. Todos los derechos reservados.</p>
        <p>Proyecto académico del taller ADSO. Datos de contacto y testimonios de demostración.</p>
      </div>
    </footer>
  );
}
