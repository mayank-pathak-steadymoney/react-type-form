"use client";

import { createContext, useContext } from "react";
import type {
  Locale,
  PostalLookupHandler,
  TypeformTranslations,
} from "../core/types";

export interface TypeformWebContextValue {
  translations: TypeformTranslations;
  t: TypeformTranslations;
  lang: Locale;
  termsText?: string | null;
  user?: any;
  authLoading?: boolean;
  pdfjs?: any;
  postalLookup?: PostalLookupHandler;
  addressCountry?: string;
}

export const TypeformWebContext = createContext<TypeformWebContextValue | null>(null);

export function useTypeformWeb(): TypeformWebContextValue {
  const ctx = useContext(TypeformWebContext);
  if (!ctx) {
    throw new Error("useTypeformWeb must be used within a TypeformWebContext.Provider.");
  }
  return ctx;
}
