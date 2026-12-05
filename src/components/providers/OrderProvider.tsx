"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { BrewMethod } from "@/data/varietals";

export type Experience = "Mesa en barra" | "Domicilio" | "Ritual Omakase";

export interface OrderPrefill {
  varietalId?: string;
  method?: BrewMethod;
  experience?: Experience;
  /** Cambia en cada solicitud para que el formulario aplique el prefill aunque los valores se repitan. */
  nonce: number;
}

interface OrderContextValue {
  prefill: OrderPrefill | null;
  requestPrefill: (draft: Omit<OrderPrefill, "nonce">) => void;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [prefill, setPrefill] = useState<OrderPrefill | null>(null);

  const requestPrefill = useCallback((draft: Omit<OrderPrefill, "nonce">) => {
    setPrefill({ ...draft, nonce: Date.now() });
  }, []);

  const value = useMemo(() => ({ prefill, requestPrefill }), [prefill, requestPrefill]);
  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder debe usarse dentro de <OrderProvider>");
  return ctx;
}
