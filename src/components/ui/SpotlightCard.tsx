"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";

/**
 * Spotlight Border Effect: un halo radial dorado sigue al cursor e ilumina
 * tanto el borde de 1px como, muy tenuemente, la superficie interior.
 */
export function SpotlightCard({
  children,
  className = "",
  innerClassName = "",
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${e.clientX - r.left}px`);
    el.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      className={`group/spot relative rounded-[1.75rem] p-px [--sx:50%] [--sy:0%] ${className}`}
      style={{
        background:
          "radial-gradient(420px circle at var(--sx) var(--sy), rgb(212 175 55 / 0.55), transparent 45%), rgb(255 255 255 / 0.08)",
      }}
    >
      <div className={`relative h-full overflow-hidden rounded-[calc(1.75rem-1px)] bg-emerald-deep ${innerClassName}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
          style={{
            background: "radial-gradient(520px circle at var(--sx) var(--sy), rgb(212 175 55 / 0.09), transparent 40%)",
          }}
        />
        {children}
      </div>
    </div>
  );
}
