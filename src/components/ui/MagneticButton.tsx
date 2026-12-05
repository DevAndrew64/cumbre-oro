"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { type ComponentPropsWithoutRef, type ReactNode, type PointerEvent } from "react";

type Variant = "gold" | "ghost";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold tracking-wide transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  gold: "shine bg-gold text-obsidian hover:bg-gold-soft",
  ghost: "border border-white/15 bg-white/[0.03] text-parchment backdrop-blur-xl hover:border-gold/60 hover:text-gold-soft",
};

interface MagneticProps {
  children: ReactNode;
  variant?: Variant;
  strength?: number;
  className?: string;
}

function useMagnet(strength: number) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };
  return { style: { x: sx, y: sy }, onPointerMove, onPointerLeave };
}

export function MagneticButton({
  children,
  variant = "gold",
  strength = 0.35,
  className = "",
  ...props
}: MagneticProps & Omit<ComponentPropsWithoutRef<"button">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "style">) {
  const magnet = useMagnet(strength);
  return (
    <motion.button
      {...props}
      style={magnet.style}
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function MagneticLink({
  children,
  variant = "gold",
  strength = 0.35,
  className = "",
  ...props
}: MagneticProps & Omit<ComponentPropsWithoutRef<"a">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "style">) {
  const magnet = useMagnet(strength);
  return (
    <motion.a
      {...props}
      style={magnet.style}
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </motion.a>
  );
}
