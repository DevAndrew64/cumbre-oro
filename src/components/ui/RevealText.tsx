"use client";

import { useRef, type ElementType } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface RevealTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** Segundos entre palabra y palabra */
  stagger?: number;
  /** Inicio del ScrollTrigger */
  start?: string;
  id?: string;
}

/**
 * Revelado palabra por palabra: cada palabra emerge con clip-path
 * y pasa de blur(12px) a blur(0px) cuando entra en el viewport.
 */
export function RevealText({ text, as: Tag = "p", className = "", stagger = 0.045, start = "top 85%", id }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-word]",
          { clipPath: "inset(-10% -5% 100% -5%)", filter: "blur(12px)", y: "0.4em", opacity: 0 },
          {
            clipPath: "inset(-10% -5% -30% -5%)",
            filter: "blur(0px)",
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: "expo.out",
            stagger,
            scrollTrigger: { trigger: ref.current, start, once: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true" data-word className="inline-block will-change-[filter,transform]">
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
