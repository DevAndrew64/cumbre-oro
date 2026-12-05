"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Thermometer, Timer, Droplets } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";

/* ---------- Modelo de la curva de tostión ---------- */

// Temperatura de grano (°C) por minuto. Carga a 200 °C, punto de retorno y desarrollo.
const KEYS: [number, number][] = [
  [0, 200],
  [1.5, 95],
  [3, 128],
  [5, 158],
  [7, 184],
  [8, 196],
  [9.5, 205],
  [10.75, 215],
  [12, 226],
];

const W = 640;
const H = 400;
const PAD = { l: 52, r: 20, t: 24, b: 44 };
const T_MAX = 12;
const C_MIN = 80;
const C_MAX = 240;

const xOf = (t: number) => PAD.l + (t / T_MAX) * (W - PAD.l - PAD.r);
const yOf = (c: number) => H - PAD.b - ((c - C_MIN) / (C_MAX - C_MIN)) * (H - PAD.t - PAD.b);

/** Interpolación de Catmull-Rom sobre los puntos clave. */
function tempAt(t: number): number {
  const n = KEYS.length;
  let i = 0;
  while (i < n - 2 && t > (KEYS[i + 1]?.[0] ?? 0)) i++;
  const p0 = KEYS[Math.max(0, i - 1)]!;
  const p1 = KEYS[i]!;
  const p2 = KEYS[i + 1]!;
  const p3 = KEYS[Math.min(n - 1, i + 2)]!;
  const u = Math.min(1, Math.max(0, (t - p1[0]) / (p2[0] - p1[0])));
  const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0] || 1)) * (p2[0] - p1[0]);
  const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0] || 1)) * (p2[0] - p1[0]);
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[1] + (u3 - u2) * m2;
}

/* ---------- Etapas ---------- */

interface Stage {
  name: string;
  drop: number;
  dropTime: number;
  development: string;
  notes: string[];
  oils: string;
  pairing: string;
}

const STAGES: Stage[] = [
  {
    name: "Ligera Floral",
    drop: 205,
    dropTime: 9.5,
    development: "15 %",
    notes: ["Jazmín", "Té blanco", "Cítricos"],
    oils: "Superficie seca y mate. Los aceites siguen dentro de la celda y la acidez brilla como en la cereza recién cogida.",
    pairing: "Geisha en V60",
  },
  {
    name: "Media Miel",
    drop: 215,
    dropTime: 10.75,
    development: "20 %",
    notes: ["Miel de caña", "Caramelo", "Durazno"],
    oils: "Aparecen los primeros destellos en la superficie. Los azúcares se caramelizan y el cuerpo se vuelve redondo.",
    pairing: "Tabi Honey en Chemex",
  },
  {
    name: "Oscura Cacao",
    drop: 226,
    dropTime: 12,
    development: "26 %",
    notes: ["Cacao al 75 %", "Nuez moscada", "Avellana"],
    oils: "Los aceites migran al exterior con un brillo satinado. Amargor noble, acidez baja y cuerpo denso para espresso.",
    pairing: "Castillo de Altura en espresso",
  },
];

// Progreso de scroll (0–1) → minuto de tostión, por tramos alineados con cada etapa.
const SEGMENTS: [number, number, number, number][] = [
  [0, 0.33, 6, 9.5],
  [0.33, 0.66, 9.5, 10.75],
  [0.66, 1, 10.75, 12],
];
function timeAt(p: number) {
  for (const [p0, p1, t0, t1] of SEGMENTS) {
    if (p <= p1) return t0 + ((p - p0) / (p1 - p0)) * (t1 - t0);
  }
  return T_MAX;
}
const stageAt = (p: number) => (p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
const STAGE_TARGET = [0.2, 0.55, 1];

const beanColor = gsap.utils.interpolate(["#a08048", "#8a5a33", "#5e3820", "#2b1810"]);

export function RoastLab() {
  const root = useRef<HTMLElement>(null);
  const clipRect = useRef<SVGRectElement>(null);
  const head = useRef<SVGGElement>(null);
  const bean = useRef<SVGEllipseElement>(null);
  const sheen = useRef<SVGEllipseElement>(null);
  const tempLabel = useRef<HTMLSpanElement>(null);
  const timeLabel = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const proxy = useRef({ p: 0 });
  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);
  const lenis = useLenis();

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 240; i++) {
      const t = (i / 240) * T_MAX;
      pts.push(`${i === 0 ? "M" : "L"}${xOf(t).toFixed(1)},${yOf(tempAt(t)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const apply = (p: number) => {
    const t = timeAt(p);
    const c = tempAt(t);
    const x = xOf(t);
    clipRect.current?.setAttribute("width", String(Math.max(0, x - PAD.l + 2)));
    head.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${yOf(c).toFixed(1)})`);
    const colorP = Math.min(1, Math.max(0, (t - 6) / 6));
    bean.current?.setAttribute("fill", beanColor(colorP));
    sheen.current?.setAttribute("opacity", String(t < 10.75 ? ((t - 6) / 4.75) * 0.12 : 0.12 + ((t - 10.75) / 1.25) * 0.55));
    if (tempLabel.current) tempLabel.current.textContent = c.toFixed(1);
    if (timeLabel.current) {
      const m = Math.floor(t);
      timeLabel.current.textContent = `${m}:${String(Math.round((t - m) * 60) % 60).padStart(2, "0")}`;
    }
    const s = stageAt(p);
    if (s !== stageRef.current) {
      stageRef.current = s;
      setStage(s);
    }
  };

  useGSAP(
    () => {
      apply(0);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        triggerRef.current = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "+=240%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            proxy.current.p = self.progress;
            apply(self.progress);
          },
        });
        return () => {
          triggerRef.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const goToStage = (i: number) => {
    const target = STAGE_TARGET[i] ?? 0;
    const st = triggerRef.current;
    if (st) {
      const y = st.start + (st.end - st.start) * target;
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: "smooth" });
      return;
    }
    gsap.to(proxy.current, { p: target, duration: 1.2, ease: "power2.inOut", onUpdate: () => apply(proxy.current.p) });
  };

  const current = STAGES[stage]!;

  return (
    <section id="laboratorio" ref={root} aria-labelledby="lab-title" className="relative flex min-h-[100svh] items-center bg-emerald-deep py-24 outline-none md:pb-6 md:pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_75%_50%,rgb(200_109_81/0.10),transparent_70%)]" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 md:grid-cols-12 md:px-8 lg:gap-12">
        <div className="md:col-span-6 lg:col-span-5">
          <p className="mb-3 text-sm text-copper">Laboratorio de tostión</p>
          <h2 id="lab-title" className="font-display text-[clamp(2.4rem,4.2vw,3.8rem)] font-light leading-[1]">
            Un mismo grano, tres destinos.
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-parchment/65">
            <span className="hidden md:inline">Desliza para tostar.</span>
            <span className="md:hidden">Toca un perfil para tostar.</span> La curva muestra la temperatura del grano minuto a minuto; donde la detenemos decide
            qué notas llegan a tu taza.
          </p>

          <div role="tablist" aria-label="Perfiles de tostión" className="mt-6 flex flex-wrap gap-1">
            {STAGES.map((s, i) => (
              <button
                key={s.name}
                role="tab"
                type="button"
                aria-selected={stage === i}
                onClick={() => goToStage(i)}
                className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  stage === i ? "text-obsidian" : "text-parchment/70 hover:text-parchment"
                }`}
              >
                {stage === i && (
                  <motion.span layoutId="roast-tab" className="absolute inset-0 -z-0 rounded-full bg-copper" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">
                  {i + 1}. {s.name}
                </span>
              </button>
            ))}
          </div>

          <div className="relative mt-6 min-h-[250px]" role="tabpanel" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.name}
                initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="font-display text-4xl italic text-parchment">{current.name}</p>
                <dl className="tabular mt-5 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-parchment/50">Salida</dt>
                    <dd className="mt-1 text-lg font-semibold">{current.drop} °C</dd>
                  </div>
                  <div>
                    <dt className="text-parchment/50">Tiempo</dt>
                    <dd className="mt-1 text-lg font-semibold">
                      {Math.floor(current.dropTime)}:{String(Math.round((current.dropTime % 1) * 60)).padStart(2, "0")} min
                    </dd>
                  </div>
                  <div>
                    <dt className="text-parchment/50">Desarrollo</dt>
                    <dd className="mt-1 text-lg font-semibold">{current.development}</dd>
                  </div>
                </dl>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Notas aromáticas">
                  {current.notes.map((n) => (
                    <li key={n} className="rounded-full border border-gold/30 px-3 py-1 text-sm text-gold-soft">
                      {n}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 flex max-w-md gap-3 text-[0.95rem] leading-relaxed text-parchment/70">
                  <Droplets className="mt-1 h-4 w-4 shrink-0 text-copper" aria-hidden="true" />
                  {current.oils}
                </p>
                <p className="mt-3 text-sm text-parchment/50">Lo servimos como: {current.pairing}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Gráfica de la curva */}
        <figure className="glass relative rounded-[2rem] p-4 md:col-span-6 md:p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-4 px-2">
            <figcaption className="text-sm text-parchment/60">Temperatura del grano durante la tostión</figcaption>
            <div className="tabular flex items-center gap-4 text-sm" aria-hidden="true">
              <span className="flex items-center gap-1.5">
                <Thermometer className="h-4 w-4 text-copper" />
                <span ref={tempLabel}>—</span> °C
              </span>
              <span className="flex items-center gap-1.5">
                <Timer className="h-4 w-4 text-gold" />
                <span ref={timeLabel}>—</span>
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Curva de temperatura que sube de 95 °C a 226 °C en doce minutos, con el primer crack a los ocho minutos">
            <defs>
              <linearGradient id="curve-gold" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#d4af37" stopOpacity="0.4" />
                <stop offset="70%" stopColor="#d4af37" />
                <stop offset="100%" stopColor="#c86d51" />
              </linearGradient>
              <linearGradient id="curve-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#d4af37" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
              </linearGradient>
              <clipPath id="curve-clip">
                <rect ref={clipRect} x={PAD.l} y="0" width="0" height={H} />
              </clipPath>
              <radialGradient id="bean-sheen" cx="35%" cy="30%" r="50%">
                <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Rejilla */}
            {[100, 150, 200].map((c) => (
              <g key={c}>
                <line x1={PAD.l} x2={W - PAD.r} y1={yOf(c)} y2={yOf(c)} stroke="rgb(255 255 255 / 0.07)" />
                <text x={PAD.l - 10} y={yOf(c) + 4} textAnchor="end" className="fill-parchment/40 text-[11px] tabular">
                  {c}°
                </text>
              </g>
            ))}
            {[0, 3, 6, 9, 12].map((t) => (
              <text key={t} x={xOf(t)} y={H - PAD.b + 22} textAnchor="middle" className="fill-parchment/40 text-[11px] tabular">
                {t} min
              </text>
            ))}

            {/* Primer crack */}
            <line x1={xOf(8)} x2={xOf(8)} y1={PAD.t} y2={H - PAD.b} stroke="#c86d51" strokeOpacity="0.5" strokeDasharray="3 5" />
            <text x={xOf(8) - 6} y={PAD.t + 12} textAnchor="end" className="fill-copper text-[11px]">
              Primer crack
            </text>

            {/* Curva fantasma completa */}
            <path d={curvePath} fill="none" stroke="rgb(244 239 230 / 0.12)" strokeWidth="1.5" strokeDasharray="2 6" />

            {/* Curva viva, revelada por el scroll */}
            <g clipPath="url(#curve-clip)">
              <path d={`${curvePath} L${xOf(T_MAX)},${H - PAD.b} L${PAD.l},${H - PAD.b} Z`} fill="url(#curve-fill)" />
              <path d={curvePath} fill="none" stroke="url(#curve-gold)" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* Puntos de salida de cada perfil */}
            {STAGES.map((s, i) => (
              <g key={s.name} transform={`translate(${xOf(s.dropTime)} ${yOf(s.drop)})`}>
                <circle r={stage === i ? 7 : 4} fill={stage >= i ? "#d4af37" : "rgb(244 239 230 / 0.25)"} className="transition-all duration-500" />
              </g>
            ))}

            {/* Cabeza de la curva */}
            <g ref={head}>
              <circle r="14" fill="#d4af37" opacity="0.18" />
              <circle r="5" fill="#f4efe6" />
            </g>

            {/* Grano que se oscurece */}
            <g transform={`translate(${PAD.l + 70} ${PAD.t + 70}) rotate(-25)`}>
              <ellipse ref={bean} rx="26" ry="36" fill="#a08048" />
              <path d="M-2 -32 C -12 -8, 10 8, 0 32" stroke="rgb(0 0 0 / 0.45)" strokeWidth="3" fill="none" strokeLinecap="round" />
              <ellipse ref={sheen} rx="22" ry="30" fill="url(#bean-sheen)" opacity="0" />
            </g>
          </svg>
        </figure>
      </div>
    </section>
  );
}
