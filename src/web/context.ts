"use client";

import { createContext, useContext } from "react";
import type { Locale } from "../core/types";

export interface TypeformWebContextValue {
  translations?: Record<string, any>;
  t?: Record<string, any>;
  lang: Locale;
  termsText?: string | null;
  user?: any;
  authLoading?: boolean;
}

export const TypeformWebContext = createContext<TypeformWebContextValue>({
  lang: "en",
});

export function useTypeformWeb() {
  const ctx = useContext(TypeformWebContext);
  return {
    ...ctx,
    t: ctx.translations || ctx.t,
  };
}
