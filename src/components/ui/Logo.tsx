"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Isotipo: tres cumbres andinas trazadas en una línea continua,
 * con un grano de café que se eleva como un sol dorado entre ellas.
 */
export function Logo({ className = "", withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  const reduce = useReducedMotion();
  const draw = reduce
    ? {}
    : {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
      };

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="logo-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f5e2a1" />
            <stop offset="55%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8a6a1c" />
          </linearGradient>
        </defs>
        {/* Grano-sol */}
        <motion.g
          initial={reduce ? undefined : { y: 6, opacity: 0 }}
          animate={reduce ? undefined : { y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <ellipse cx="24" cy="15" rx="5.2" ry="7" fill="url(#logo-gold)" transform="rotate(-28 24 15)" />
          <path d="M21.6 9.6c2.6 2.1 2 6.8 4.8 10.8" stroke="#080a09" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </motion.g>
        {/* Cordillera */}
        <motion.path
          d="M3 40 L15 22 L21 30 L28 19 L36 30 L40 25 L45 40"
          fill="none"
          stroke="url(#logo-gold)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          {...draw}
          transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
        />
        <motion.path
          d="M3 40 H45"
          stroke="#d4af37"
          strokeOpacity="0.5"
          strokeWidth="1"
          {...draw}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] font-medium tracking-[0.02em] text-parchment">
            Cumbre <span className="italic text-gold">&amp;</span> Oro
          </span>
          <span className="mt-0.5 text-[0.6rem] tracking-[0.28em] text-parchment/50">Reserve Coffee Lab</span>
        </span>
      )}
    </span>
  );
}
