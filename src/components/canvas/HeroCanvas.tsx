"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

/** Fallback elegante: grano dorado en SVG con halo, sin WebGL. */
export function BeanFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center md:justify-end md:pr-[12vw]" aria-hidden="true">
      <div className="relative h-[46vmin] w-[34vmin]">
        <div className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgb(212_175_55/0.22),transparent_62%)] blur-2xl" />
        <svg viewBox="0 0 120 160" className="relative h-full w-full -rotate-[24deg] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
          <defs>
            <radialGradient id="fb-gold" cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#fbeab0" />
              <stop offset="40%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#5c3f0f" />
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="80" rx="46" ry="74" fill="url(#fb-gold)" />
          <path d="M58 10 C 40 50, 78 100, 60 150" stroke="#2a1a08" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.75" />
        </svg>
      </div>
    </div>
  );
}

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <BeanFallback /> : this.props.children;
  }
}

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") ?? canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

export function HeroCanvas() {
  const reduce = useReducedMotion() ?? false;
  const [support, setSupport] = useState<"pending" | "yes" | "no">("pending");
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSupport(detectWebGL() ? "yes" : "no");
  }, []);

  // Pausa el render loop cuando el hero sale del viewport (ahorro de GPU/batería).
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      {/* El fallback permanece debajo hasta que WebGL pinta su primer frame */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}>
        <BeanFallback />
      </div>
      {support === "yes" && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <WebGLBoundary>
            <HeroScene reduceMotion={reduce} active={active} onReady={() => setReady(true)} />
          </WebGLBoundary>
        </div>
      )}
    </div>
  );
}
